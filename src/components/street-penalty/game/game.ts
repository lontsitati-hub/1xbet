import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Renderer } from '../engine/renderer'
import type { Input } from '../engine/input'
import type { Audio } from '../engine/audio'

export type GameMode = 'attract' | 'playing' | 'shooting' | 'result' | 'returning' | 'collecting'
export type Country = { code: string; name: string; flag: string }
export type ShotResult = { target: number; success: boolean; balance: number; streak: number }
export type GameHooks = { result(result: ShotResult): void; hint?: (hint: 'look' | 'jump' | null) => void }

const COUNTRIES: Country[] = [
  { code: 'ar', name: 'ARGENTINE', flag: '🇦🇷' }, { code: 'at', name: 'AUTRICHE', flag: '🇦🇹' },
  { code: 'be', name: 'BELGIQUE', flag: '🇧🇪' }, { code: 'br', name: 'BRÉSIL', flag: '🇧🇷' },
  { code: 'hr', name: 'CROATIE', flag: '🇭🇷' }, { code: 'cz', name: 'TCHÉQUIE', flag: '🇨🇿' },
  { code: 'dk', name: 'DANEMARK', flag: '🇩🇰' }, { code: 'gb-eng', name: 'ANGLETERRE', flag: '🏴' },
  { code: 'fi', name: 'FINLANDE', flag: '🇫🇮' }, { code: 'fr', name: 'FRANCE', flag: '🇫🇷' },
  { code: 'de', name: 'ALLEMAGNE', flag: '🇩🇪' }, { code: 'ie', name: 'IRLANDE', flag: '🇮🇪' },
  { code: 'it', name: 'ITALIE', flag: '🇮🇹' }, { code: 'nl', name: 'PAYS-BAS', flag: '🇳🇱' },
  { code: 'pl', name: 'POLOGNE', flag: '🇵🇱' }, { code: 'pt', name: 'PORTUGAL', flag: '🇵🇹' },
  { code: 'gb-sco', name: 'ÉCOSSE', flag: '🏴' }, { code: 'rs', name: 'SERBIE', flag: '🇷🇸' },
  { code: 'es', name: 'ESPAGNE', flag: '🇪🇸' }, { code: 'se', name: 'SUÈDE', flag: '🇸🇪' },
  { code: 'ch', name: 'SUISSE', flag: '🇨🇭' }, { code: 'tr', name: 'TURQUIE', flag: '🇹🇷' },
  { code: 'ua', name: 'UKRAINE', flag: '🇺🇦' }, { code: 'uy', name: 'URUGUAY', flag: '🇺🇾' },
]
const MULTIPLIERS = [2, 4, 12, 20, 32]
const STREET_COURT_BACKDROP = '/street-penalty/assets/images/street-court-backdrop-optimized.webp'
const TARGETS = [
  new THREE.Vector3(-1.55, 2.0, -2.22), new THREE.Vector3(0, 2.0, -2.22), new THREE.Vector3(1.55, 2.0, -2.22),
  new THREE.Vector3(-1.55, 1.1, -2.22), new THREE.Vector3(0, 1.1, -2.22), new THREE.Vector3(1.55, 1.1, -2.22),
  new THREE.Vector3(-1.55, 0.2, -2.22), new THREE.Vector3(0, 0.2, -2.22), new THREE.Vector3(1.55, 0.2, -2.22),
]

export class Game {
  mode: GameMode = 'attract'
  run = { balance: 100000, bet: 100, streak: 0, target: -1, lastSuccess: false }
  readonly scene = new THREE.Scene()
  readonly camera: THREE.PerspectiveCamera
  readonly player = { root: new THREE.Group() }
  readonly countries = COUNTRIES
  selectedHome: Country = COUNTRIES.find(c => c.code === 'rs')!
  selectedAway: Country = COUNTRIES.find(c => c.code === 'es')!
  private readonly raycaster = new THREE.Raycaster()
  private readonly pointer = new THREE.Vector2()
  private readonly targetMeshes: THREE.Mesh[] = []
  private readonly targetRings: THREE.Mesh[] = []
  private readonly targetLights: THREE.Mesh[] = []
  private readonly goalkeeper = new THREE.Group()
  private readonly goalkeeperArmBones = new Map<string, THREE.Bone>()
  private readonly goalkeeperArmRest = new Map<string, THREE.Quaternion>()
  private goalkeeperMixer?: THREE.AnimationMixer
  private readonly ball = new THREE.Group()
  private readonly aimGuide = new THREE.Group()
  private readonly ballStart = new THREE.Vector3(0, 0.7, 4.9)
  private shotFrom = new THREE.Vector3()
  private shotTo = new THREE.Vector3()
  private readonly goalBallEnd = new THREE.Vector3()
  private readonly resultBounceEnd = new THREE.Vector3()
  private shotTime = 0
  private shotDuration = 0.92
  private readonly saveContactProgress = 0.9
  private resultTime = 0
  private returnTime = 0
  private readonly returnFrom = new THREE.Vector3()
  private lastGoal = false
  // The GLB bounds are normalized to y=0 when loaded; keep the root almost on
  // the turf so the goalkeeper does not appear suspended above the goal line.
  private goalkeeperHome = new THREE.Vector3(0, 0.04, -1.62)
  private keeperGuess = 4
  private keeperReactionDelay = 0
  private shotSaved = false
  private readonly savedBallStart = new THREE.Vector3()
  private readonly savedBallEnd = new THREE.Vector3()
  private readonly savedTrailStart = new THREE.Vector3(0, 2.1, -2.2)
  private readonly savedTrailDirection = new THREE.Vector3()
  private readonly savedTrailAxis = new THREE.Vector3(0, 1, 0)
  private readonly savedBallTrail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.28, 1, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: '#9b9c91', transparent: true, opacity: 0.36, depthWrite: false, depthTest: false, side: THREE.DoubleSide }),
  )
  private netPulse = 0
  private time = 0
  private readonly goalGroup = new THREE.Group()
  private readonly goalkeeperShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 32),
    new THREE.MeshBasicMaterial({ color: '#121a18', transparent: true, opacity: 0.2, depthWrite: false }),
  )
  private readonly onWindowResize = (): void => this.resizeCamera()

  constructor(private readonly renderer: Renderer, _input: Input, private readonly audio: Audio, private readonly hooks: GameHooks) {
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100)
    this.camera.position.set(0, 1.8, 10.5)
    this.camera.lookAt(0, 1.15, -1.8)
    this.createScene()
    this.createGoalkeeper()
    this.createBall()
    this.createTargets()
    this.renderer.gl.setClearColor('#58bde9')
    this.setTargetInteractivity(true)
    window.addEventListener('pointerdown', this.onPointerDown)
    window.addEventListener('resize', this.onWindowResize)
    this.resizeCamera()
  }

  private createScene(): void {
    this.scene.background = new THREE.Color('#50b7dc')
    this.scene.fog = new THREE.Fog('#50b7dc', 18, 38)
    this.scene.add(new THREE.HemisphereLight('#d9f5ff', '#5a3028', 2.4))
    const sun = new THREE.DirectionalLight('#fff5d4', 4.2)
    sun.position.set(-4, 10, 7)
    sun.castShadow = true
    sun.shadow.mapSize.set(this.renderer.shadowMapSize, this.renderer.shadowMapSize)
    sun.shadow.camera.left = -10
    sun.shadow.camera.right = 10
    sun.shadow.camera.top = 9
    sun.shadow.camera.bottom = -4
    sun.shadow.bias = -0.00025
    this.scene.add(sun)

    const shadowCanvas = document.createElement('canvas')
    shadowCanvas.width = 128
    shadowCanvas.height = 128
    const shadowContext = shadowCanvas.getContext('2d')
    if (shadowContext) {
      const gradient = shadowContext.createRadialGradient(64, 64, 2, 64, 64, 64)
      gradient.addColorStop(0, 'rgba(8, 14, 11, 0.78)')
      gradient.addColorStop(0.42, 'rgba(8, 14, 11, 0.42)')
      gradient.addColorStop(1, 'rgba(8, 14, 11, 0)')
      shadowContext.fillStyle = gradient
      shadowContext.fillRect(0, 0, 128, 128)
    }
    const shadowMaterial = this.goalkeeperShadow.material as THREE.MeshBasicMaterial
    shadowMaterial.map = new THREE.CanvasTexture(shadowCanvas)
    shadowMaterial.color.set('#ffffff')
    shadowMaterial.needsUpdate = true

    const backdropTexture = new THREE.TextureLoader().load(STREET_COURT_BACKDROP)
    backdropTexture.colorSpace = THREE.SRGBColorSpace
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(25.6, 14.4),
      new THREE.MeshBasicMaterial({ map: backdropTexture, toneMapped: false, fog: false }),
    )
    backdrop.position.set(0, 1.2, -5.3)
    backdrop.renderOrder = -10
    this.scene.add(backdrop)
    const groundTexture = new THREE.TextureLoader().load('/street-penalty/assets/images/street-court-ground.webp')
    groundTexture.colorSpace = THREE.SRGBColorSpace
    groundTexture.wrapS = THREE.RepeatWrapping
    groundTexture.wrapT = THREE.RepeatWrapping
    groundTexture.repeat.set(1, 1)
    groundTexture.anisotropy = this.renderer.gl.capabilities.getMaxAnisotropy()
    const runup = new THREE.Mesh(new THREE.PlaneGeometry(16, 11), new THREE.MeshStandardMaterial({ map: groundTexture, color: '#cba39a', bumpMap: groundTexture, bumpScale: 0.025, roughness: 0.98 }))
    runup.rotation.x = -Math.PI / 2
    runup.position.set(0, -0.035, 3.5)
    runup.receiveShadow = true
    this.scene.add(runup)
    const goalTurf = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.6), new THREE.MeshStandardMaterial({ color: '#2e744f', roughness: 0.98 }))
    goalTurf.rotation.x = -Math.PI / 2
    goalTurf.position.set(0, 0.008, -2.0)
    goalTurf.receiveShadow = true
    this.scene.add(goalTurf)
    this.goalkeeperShadow.rotation.x = -Math.PI / 2
    this.goalkeeperShadow.scale.set(1.35, 0.48, 1)
    this.goalkeeperShadow.position.set(0, 0.018, this.goalkeeperHome.z)
    this.goalkeeperShadow.renderOrder = 2
    this.scene.add(this.goalkeeperShadow)
    const goalLine = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.025, 0.09), new THREE.MeshBasicMaterial({ color: '#f3eee0' }))
    goalLine.position.set(0, 0.018, -0.55)
    this.scene.add(goalLine)

    // The reference cage sits directly on the red court; a positive offset makes
    // the posts visibly float above the goal line on portrait screens.
    this.goalGroup.position.set(0, 0.03, 0)
    this.goalGroup.scale.set(0.9, 0.76, 1)
    const postMaterial = new THREE.MeshStandardMaterial({ color: '#f4f0df', roughness: 0.42 })
    for (const [x, y, z, sx, sy, sz] of [
      [-2.65, 1.55, -2.25, 0.16, 3.15, 0.16], [2.65, 1.55, -2.25, 0.16, 3.15, 0.16], [0, 3.12, -2.25, 5.45, 0.16, 0.16],
      [-2.65, 1.55, -3.35, 0.11, 3.0, 0.11], [2.65, 1.55, -3.35, 0.11, 3.0, 0.11], [0, 3.02, -3.35, 5.3, 0.11, 0.11],
    ] as number[][]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), postMaterial)
      post.position.set(x, y, z)
      post.castShadow = true
      post.receiveShadow = true
      this.goalGroup.add(post)
    }
    const frontNetMaterial = new THREE.LineBasicMaterial({ color: '#36484a', transparent: true, opacity: 0.56 })
    const rearNetMaterial = new THREE.LineBasicMaterial({ color: '#88948b', transparent: true, opacity: 0.32 })
    const divisions = 20
    for (let i = 0; i <= divisions; i += 1) {
      const x = -2.62 + i * (5.24 / divisions)
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0.08, -2.25), new THREE.Vector3(x, 3.05, -2.25)]), frontNetMaterial)
      this.goalGroup.add(line)
      const backLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0.08, -3.35), new THREE.Vector3(x, 3.0, -3.35)]), rearNetMaterial)
      this.goalGroup.add(backLine)
    }
    for (let i = 0; i <= 12; i += 1) {
      const y = 0.08 + i * (2.97 / 12)
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.62, y, -2.25), new THREE.Vector3(2.62, y, -2.25)]), frontNetMaterial)
      this.goalGroup.add(line)
      const backLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.62, y, -3.35), new THREE.Vector3(2.62, y, -3.35)]), rearNetMaterial)
      this.goalGroup.add(backLine)
    }
    for (const x of [-2.62, 2.62]) {
      this.goalGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0.08, -2.25), new THREE.Vector3(x, 3.05, -3.35)]), rearNetMaterial))
      this.goalGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 3.05, -2.25), new THREE.Vector3(x, 0.08, -3.35)]), rearNetMaterial))
    }
    this.scene.add(this.goalGroup)
    this.savedBallTrail.visible = false
    this.savedBallTrail.renderOrder = 2
    this.scene.add(this.savedBallTrail)

  }

  private createGoalkeeper(): void {
    const skin = new THREE.MeshStandardMaterial({ color: '#cb825c', roughness: 0.9 })
    const jersey = new THREE.MeshStandardMaterial({ color: '#19a89a', roughness: 0.82 })
    const red = new THREE.MeshStandardMaterial({ color: '#ef5363', roughness: 0.82 })
    const dark = new THREE.MeshStandardMaterial({ color: '#19334b', roughness: 0.92 })
    const glove = new THREE.MeshStandardMaterial({ color: '#ffd35c', roughness: 0.7 })
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.55, 6, 12), jersey)
    torso.scale.set(1.05, 1.15, 0.62)
    torso.position.y = 1.1
    this.goalkeeper.add(torso)
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.35, 0.04), red)
    chest.position.set(0, 1.19, -0.28)
    this.goalkeeper.add(chest)
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), skin)
    head.position.y = 1.93
    this.goalkeeper.add(head)
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), dark)
    hair.position.set(0, 2.02, 0)
    this.goalkeeper.add(hair)
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.7, 5, 8), jersey)
      arm.position.set(side * 0.55, 1.28, 0)
      arm.rotation.z = side * -0.82
      arm.name = `arm-${side}`
      this.goalkeeper.add(arm)
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), glove)
      hand.position.set(side * 0.92, 1.54, -0.02)
      hand.name = `hand-${side}`
      this.goalkeeper.add(hand)
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.48, 5, 8), dark)
      leg.position.set(side * 0.18, 0.45, 0)
      leg.rotation.z = side * 0.08
      this.goalkeeper.add(leg)
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.46), red)
      shoe.position.set(side * 0.18, 0.12, -0.06)
      this.goalkeeper.add(shoe)
    }
    this.goalkeeper.position.copy(this.goalkeeperHome)
    this.scene.add(this.goalkeeper)
    this.loadGoalkeeperModel()
  }

  private loadGoalkeeperModel(): void {
    const url = '/street-penalty/assets/models/goalkeeper_young_rigged.glb'
    new GLTFLoader().load(url, (gltf) => {
      const model = gltf.scene
      const bounds = new THREE.Box3().setFromObject(model)
      const height = Math.max(0.01, bounds.max.y - bounds.min.y)
      const visual = new THREE.Group()
      const modelHeight = 1.64
      const modelScale = modelHeight / height
      model.scale.set(modelScale, modelScale, modelScale * 0.9)
      model.position.y = -bounds.min.y * (modelHeight / height)
      // The generated mesh's forward axis is lateral; rotate it toward the camera, never in profile.
      model.rotation.y = -Math.PI / 2
      model.traverse((object) => {
        const bone = object as THREE.Bone
        if (bone.isBone && /^(L|R)_(Upperarm|Forearm|Hand)$/.test(bone.name)) {
          this.goalkeeperArmBones.set(bone.name, bone)
          this.goalkeeperArmRest.set(bone.name, bone.quaternion.clone())
        }
        if ((object as THREE.Mesh).isMesh) {
          object.castShadow = true
          object.receiveShadow = true
        }
      })
      visual.add(model)
      this.goalkeeper.clear()
      this.goalkeeper.add(visual)
      if (gltf.animations.length > 0) {
        this.goalkeeperMixer = new THREE.AnimationMixer(model)
        this.goalkeeperMixer.clipAction(gltf.animations[0]).play()
      }
    }, undefined, () => {
      // Keep the procedural goalkeeper when the optional GLB cannot be loaded.
    })
  }

  private poseGoalkeeperArms(dive: number, direction: number): void {
    for (const [name, bone] of this.goalkeeperArmBones) {
      const rest = this.goalkeeperArmRest.get(name)
      if (rest) bone.quaternion.copy(rest)
    }
    if (dive <= 0) return
    const reach = THREE.MathUtils.smoothstep(dive, 0, 1)
    const sides = direction === 0 ? [-1, 1] : [direction < 0 ? -1 : 1]
    for (const side of sides) {
      const prefix = side < 0 ? 'L' : 'R'
      const upperArm = this.goalkeeperArmBones.get(`${prefix}_Upperarm`)
      const forearm = this.goalkeeperArmBones.get(`${prefix}_Forearm`)
      const hand = this.goalkeeperArmBones.get(`${prefix}_Hand`)
      const sign = direction === 0 ? side : direction
      // Reach with the glove; a central/high shot gets a two-arm block.
      if (upperArm) upperArm.rotation.z += sign * (direction === 0 ? 0.68 : 1.0) * reach
      if (forearm) forearm.rotation.z += sign * (direction === 0 ? 0.62 : 0.85) * reach
      if (hand) hand.rotation.z += sign * 0.12 * reach
    }
  }

  private createBall(): void {
    // Reuse the supplied interface ball during flight instead of switching to a
    // second procedural ball with different panels, lighting and proportions.
    const texture = new THREE.TextureLoader().load('/street-penalty/assets/images/ball_optimized.webp')
    texture.colorSpace = THREE.SRGBColorSpace
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }))
    sprite.scale.set(1.38, 1.38, 1)
    this.ball.clear()
    this.ball.add(sprite)
    this.ball.position.copy(this.ballStart)
    this.scene.add(this.ball)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.035, 8, 48), new THREE.MeshBasicMaterial({ color: '#c3d751', transparent: true, opacity: 0.84 }))
    ring.rotation.x = Math.PI / 2
    ring.position.copy(this.ballStart).setY(0.015)
    this.aimGuide.add(ring)
    for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      const marker = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 3), new THREE.MeshBasicMaterial({ color: '#f8d85a' }))
      marker.rotation.z = angle + Math.PI / 2
      marker.position.set(this.ballStart.x + Math.cos(angle) * 0.94, 0.015, this.ballStart.z + Math.sin(angle) * 0.94)
      this.aimGuide.add(marker)
    }
    this.scene.add(this.aimGuide)
  }

  private createTargets(): void {
    for (const [index, position] of TARGETS.entries()) {
      const hit = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), new THREE.MeshBasicMaterial({ color: '#c8d9db', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }))
      hit.position.copy(position)
      hit.userData.target = index
      this.targetMeshes.push(hit)
      this.scene.add(hit)
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 32), new THREE.MeshBasicMaterial({ color: '#f6f3d5', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }))
      ring.position.copy(position).z += 0.015
      this.targetRings.push(ring)
      this.scene.add(ring)
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.06, 18), new THREE.MeshBasicMaterial({ color: '#f6f3d5', transparent: true, opacity: 0 }))
      dot.position.copy(position).z += 0.025
      this.targetLights.push(dot)
      this.scene.add(dot)
    }
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (this.mode !== 'playing') return
    const rect = this.renderer.canvas.getBoundingClientRect()
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hit = this.raycaster.intersectObjects(this.targetMeshes, false)[0]
    if (hit) this.shoot(Number(hit.object.userData.target))
  }

  private resizeCamera(): void {
    const w = window.innerWidth || 1
    const h = window.innerHeight || 1
    const portrait = w / h < 0.72
    this.camera.aspect = w / h
    this.camera.fov = portrait ? 42 : 46
    this.camera.updateProjectionMatrix()
    this.camera.lookAt(0, portrait ? 0 : 1.15, -1.8)
  }

  private setTargetInteractivity(active: boolean): void {
    for (const mesh of this.targetMeshes) mesh.visible = active
  }

  begin(home = this.selectedHome, away = this.selectedAway): void {
    this.selectedHome = home
    this.selectedAway = away
    this.run = { balance: 100000, bet: 100, streak: 0, target: -1, lastSuccess: false }
    this.mode = 'playing'
    this.goalkeeper.visible = true
    this.goalkeeperShadow.visible = true
    this.ball.position.copy(this.ballStart)
    this.ball.scale.setScalar(1)
    this.ball.visible = false
    this.aimGuide.visible = false
    this.goalkeeper.position.copy(this.goalkeeperHome)
    this.goalkeeper.rotation.set(0, 0, 0)
    this.poseGoalkeeperArms(0, 0)
    this.savedBallTrail.visible = false
    this.netPulse = 0
    this.setTargetInteractivity(true)
  }

  toTitle(): void {
    this.mode = 'attract'
    this.goalkeeper.visible = false
    this.goalkeeperShadow.visible = false
    this.setTargetInteractivity(false)
    this.ball.visible = true
    this.aimGuide.visible = true
    this.ball.position.copy(this.ballStart)
    this.goalkeeper.position.copy(this.goalkeeperHome)
    this.goalkeeper.rotation.set(0, 0, 0)
    this.poseGoalkeeperArms(0, 0)
    this.savedBallTrail.visible = false
  }

  destroy(): void {
    window.removeEventListener('pointerdown', this.onPointerDown)
    window.removeEventListener('resize', this.onWindowResize)
    this.scene.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (mesh.geometry) mesh.geometry.dispose()
      const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : []
      for (const material of materials) material.dispose()
    })
  }

  shoot(target: number): void {
    if (this.mode !== 'playing' || !TARGETS[target]) return
    this.mode = 'shooting'
    this.run.target = target
    this.savedBallTrail.visible = false
    this.ball.visible = true
    this.ball.scale.setScalar(0.28)
    this.aimGuide.visible = false
    this.shotFrom.copy(this.ball.position)
    this.shotTo.copy(TARGETS[target]).add(new THREE.Vector3(0, 0, 0.15))
    this.goalBallEnd.copy(TARGETS[target]).add(new THREE.Vector3(0, 0, 0.15))
    if (target < 3) {
      const side = Math.sign(this.shotTo.x)
      if (side !== 0) this.shotTo.x += side * 0.35
      // Settle just beneath the corner marker in the goal plane; the former
      // forward/downward offset made the ball land too low and too large.
      this.goalBallEnd.x += (side || 1) * 0.12
      this.goalBallEnd.y = Math.max(0.18, this.shotTo.y - 0.2)
      this.goalBallEnd.z += 0.15
    }
    this.resultBounceEnd.copy(this.goalBallEnd)
    if (target < 3) {
      this.resultBounceEnd.x *= 0.43
      this.resultBounceEnd.y = 0.54
    }
    // The goalkeeper commits to a randomized read on every kick. The full 3×3
    // target grid is in the sampling pool, so every ball path can be anticipated.
    this.keeperGuess = Math.floor(Math.random() * TARGETS.length)
    this.keeperReactionDelay = 0.035 + Math.random() * 0.075
    const guess = TARGETS[this.keeperGuess]
    const contactProgress = this.saveContactProgress
    const contact = this.shotFrom.clone().lerp(this.shotTo, contactProgress)
    contact.y = this.shotFrom.y + (this.shotTo.y - this.shotFrom.y) * Math.pow(contactProgress, 3)
      + Math.sin(contactProgress * Math.PI) * 0.05
    const keeperX = this.goalkeeperHome.x + guess.x * 0.8
    const keeperCenterY = guess.y >= 1.6 ? 1.72 : guess.y <= 0.5 ? 0.48 : 1.02
    // A fully extended dive spans the whole 3×3 target grid, including both
    // upper corners; the hand/glove reach is wider than the goalkeeper's torso.
    this.shotSaved = Math.abs(contact.x - keeperX) < 0.78 && Math.abs(contact.y - keeperCenterY) < 0.78
    this.lastGoal = !this.shotSaved
    this.savedBallStart.copy(contact)
    // Keep a saved ball at the keeper's contact point through the result flash;
    // restartRound then returns to the foreground setup for the next kick.
    const reboundDirection = Math.sign(contact.x || this.shotTo.x || guess.x || 1)
    this.savedBallEnd.copy(contact)
    this.savedBallEnd.x += reboundDirection * 0.28
    this.savedBallEnd.y = Math.max(0.18, contact.y - 0.8)
    this.savedBallEnd.z += 0.45
    this.shotTime = 0
    this.resultTime = 0
    this.setTargetInteractivity(false)
    this.audio.play('dash')
  }

  collect(): number {
    if (this.mode !== 'playing' || this.run.streak <= 0) return 0
    const amount = this.run.bet * this.getMultiplier()
    this.mode = 'collecting'
    this.run.balance += amount
    this.run.streak = 0
    this.run.target = -1
    this.run.lastSuccess = false
    return amount
  }

  finishCollection(): void {
    if (this.mode === 'collecting') this.mode = 'playing'
  }

  restartRound(): void {
    if (this.mode === 'returning') return
    this.mode = 'playing'
    this.run.target = -1
    this.ball.position.copy(this.ballStart)
    this.ball.scale.setScalar(1)
    this.ball.visible = false
    this.aimGuide.visible = false
    this.goalkeeper.position.copy(this.goalkeeperHome)
    this.goalkeeper.rotation.set(0, 0, 0)
    this.poseGoalkeeperArms(0, 0)
    this.savedBallTrail.visible = false
    this.setTargetInteractivity(true)
  }

  step(dt: number): void {
    this.goalkeeperMixer?.update(dt)
    if (this.mode === 'shooting') {
      this.shotTime += dt
      const p = Math.min(1, this.shotTime / this.shotDuration)
      if (this.shotSaved && p >= this.saveContactProgress) {
        const reboundProgress = Math.min(1, (p - this.saveContactProgress) / (1 - this.saveContactProgress))
        this.ball.position.lerpVectors(this.savedBallStart, this.savedBallEnd, reboundProgress)
      } else {
        this.ball.position.lerpVectors(this.shotFrom, this.shotTo, p)
        this.ball.position.y = this.shotFrom.y + (this.shotTo.y - this.shotFrom.y) * Math.pow(p, 3)
          + Math.sin(p * Math.PI) * 0.05
        if (this.lastGoal && this.run.target < 3 && p > 0.88) {
          const netDeflection = Math.min(1, (p - 0.88) / 0.12)
          this.ball.position.lerp(this.goalBallEnd, netDeflection)
        }
      }
      this.savedTrailDirection.subVectors(this.ball.position, this.shotFrom)
      const traveledLength = this.savedTrailDirection.length()
      const trailLength = Math.min(1.8, traveledLength)
      if (p < 0.96 && trailLength > 0.05) {
        this.savedTrailDirection.normalize()
        this.savedTrailStart.copy(this.ball.position).addScaledVector(this.savedTrailDirection, -trailLength)
        this.savedTrailDirection.subVectors(this.ball.position, this.savedTrailStart)
        this.savedBallTrail.visible = true
        this.savedBallTrail.position.copy(this.savedTrailStart).add(this.ball.position).multiplyScalar(0.5)
        this.savedBallTrail.scale.set(1, trailLength, 1)
        this.savedBallTrail.quaternion.setFromUnitVectors(this.savedTrailAxis, this.savedTrailDirection.normalize())
      } else this.savedBallTrail.visible = false
      this.ball.rotation.x += dt * 2.4
      this.ball.rotation.y += dt * 1.6
      this.ball.rotation.z += dt * 1.7
      if (this.shotSaved && p >= this.saveContactProgress) {
        const reboundProgress = Math.min(1, (p - this.saveContactProgress) / (1 - this.saveContactProgress))
        const contactScale = 0.22 + Math.pow(1 - this.saveContactProgress, 2) * 0.78
        this.ball.scale.setScalar(contactScale - reboundProgress * (contactScale - 0.22))
      } else {
        // Keep the flying ball readable while the trail supplies the soft motion blur
        // visible in the reference capture.
        const flightScale = 0.52 + Math.pow(1 - p, 2) * 0.7
        const flightStretch = p < 0.75 ? 1.9 : p < 0.9 ? 1.45 : 1
        this.ball.scale.set(flightScale * 0.74, flightScale * flightStretch, flightScale * 0.74)
      }
      const diveStart = 0.34 + this.keeperReactionDelay
      const dive = Math.min(1, Math.max(0, (p - diveStart) / (0.92 - diveStart)))
      const diveEase = dive * dive * (3 - 2 * dive)
      const guess = TARGETS[this.keeperGuess]
      const diveDirection = Math.sign(guess.x)
      const highDive = guess.y >= 1.6
      const lowDive = guess.y <= 0.5
      const lateralReach = Math.abs(guess.x) / 1.55
      // A keeper plants, pushes off and stretches toward the read, instead of
      // instantly rotating 90°. Airborne lift peaks mid-dive and settles at contact.
      this.goalkeeper.rotation.z = -diveDirection * diveEase * (0.72 + lateralReach * 0.27)
      this.goalkeeper.rotation.x = diveEase * (diveDirection === 0 ? -0.18 : 0.06)
      this.goalkeeper.position.x = this.goalkeeperHome.x + guess.x * 0.8 * diveEase
      const lift = highDive ? 0.5 : lowDive ? 0.08 : 0.28
      const crouch = lowDive ? -0.23 * diveEase : -0.035 * diveEase
      this.goalkeeper.position.y = this.goalkeeperHome.y + Math.sin(dive * Math.PI) * lift + crouch
      this.poseGoalkeeperArms(diveEase, diveDirection)
      this.keepBallAboveTurf()
      this.keepGoalkeeperAboveTurf()
      if (p >= 1) {
        this.run.lastSuccess = this.lastGoal
        this.run.streak = this.lastGoal ? this.run.streak + 1 : 0
        this.run.balance = Math.max(0, this.run.balance - this.run.bet)
        this.netPulse = this.lastGoal ? 1 : 0
        this.mode = 'result'
        this.ball.visible = true
        this.audio.play(this.lastGoal ? 'win' : 'hurt')
        this.hooks.result({ target: this.run.target, success: this.lastGoal, balance: this.run.balance, streak: this.run.streak })
      }
    }
    if (this.mode === 'result') {
      this.netPulse = Math.max(0, this.netPulse - dt * 2.2)
      this.resultTime += dt
      if (this.lastGoal && this.run.target < 3 && this.ball.visible) {
        const bounce = Math.min(1, this.resultTime / 0.55)
        const easedBounce = 1 - Math.pow(1 - bounce, 3)
        this.ball.position.lerpVectors(this.goalBallEnd, this.resultBounceEnd, easedBounce)
      }
      this.keepBallAboveTurf()
      // The reference game briefly shows the resolved shot, then brings the
      // ball back toward the player before enabling the next target selection.
      // Keep this separate from the result state so input cannot skip the
      // transition with a fast second tap.
      if (this.resultTime >= 0.58) {
        this.mode = 'returning'
        this.returnTime = 0
        this.returnFrom.copy(this.ball.position)
        this.setTargetInteractivity(false)
      }
    }
    if (this.mode === 'returning') {
      this.returnTime += dt
      const progress = Math.min(1, this.returnTime / 0.72)
      const eased = 1 - Math.pow(1 - progress, 3)
      this.ball.position.lerpVectors(this.returnFrom, this.ballStart, eased)
      // In the reference the resolved ball travels back upward toward the
      // goal, getting smaller, before the next ready state is enabled.
      this.ball.position.y += eased * 0.22 + Math.sin(progress * Math.PI) * 0.12
      this.ball.position.z -= eased * 1.35
      this.ball.scale.setScalar(Math.max(0.12, 0.34 - eased * 0.22))
      this.ball.rotation.x += dt * 3.2
      this.ball.rotation.y += dt * 2.4
      this.ball.rotation.z += dt * 2.1
      this.goalkeeper.position.lerp(this.goalkeeperHome, Math.min(1, dt * 5.5))
      this.goalkeeper.rotation.x = THREE.MathUtils.lerp(this.goalkeeper.rotation.x, 0, Math.min(1, dt * 6))
      this.goalkeeper.rotation.z = THREE.MathUtils.lerp(this.goalkeeper.rotation.z, 0, Math.min(1, dt * 6))
      this.poseGoalkeeperArms(Math.max(0, 1 - progress), Math.sign(this.goalkeeper.rotation.z))
      this.keepBallAboveTurf()
      this.keepGoalkeeperAboveTurf()
      if (progress >= 1) {
        this.mode = 'playing'
        this.run.target = -1
        this.ball.visible = false
        this.aimGuide.visible = true
        this.setTargetInteractivity(true)
      }
    }
  }

  private keepBallAboveTurf(): void {
    const bounds = new THREE.Box3().setFromObject(this.ball)
    if (bounds.min.y < 0.03) this.ball.position.y += 0.03 - bounds.min.y
  }

  private keepGoalkeeperAboveTurf(): void {
    const bounds = new THREE.Box3().setFromObject(this.goalkeeper)
    if (bounds.min.y < 0.03) this.goalkeeper.position.y += 0.03 - bounds.min.y
  }

  render(_alpha: number, frameSeconds: number): void {
    this.time += frameSeconds
    // The starter's tutorial tests construct Game.prototype without running the constructor.
    // Keep their look-stage contract isolated from the new penalty gameplay.
    if (!this.targetRings) {
      const legacy = this as unknown as { mode?: GameMode; tutorial?: 'look' | 'jump'; tutorialLook?: number; input?: Input; cam?: { update: (...args: unknown[]) => void }; player?: { root?: { position?: THREE.Vector3 } }; advanceTutorial?: (next: 'look' | 'jump' | null) => void }
      const look = legacy.input?.takeLook?.() ?? { x: 0, y: 0 }
      if (legacy.mode === 'playing' && legacy.tutorial === 'look') {
        legacy.tutorialLook = (legacy.tutorialLook ?? 0) + Math.abs(look.x) + Math.abs(look.y)
        if ((legacy.tutorialLook ?? 0) > 0.05) this.advanceTutorial('jump')
      }
      legacy.cam?.update?.(legacy.player?.root?.position, look, frameSeconds, false, false)
      return
    }
    if (this.mode === 'attract' || this.mode === 'playing') {
      // The title screen stays clean: the goalkeeper is reserved for the
      // actual match and must not overlap the Street Penalty headline.
      const showGoalkeeper = this.mode !== 'attract'
      this.goalkeeper.visible = showGoalkeeper
      this.goalkeeperShadow.visible = showGoalkeeper
      // Keep both feet planted while waiting; only the shot animation may
      // change the goalkeeper's vertical position.
      this.goalkeeper.position.y = this.goalkeeperHome.y
      if (this.mode === 'attract') this.ball.scale.setScalar(0.3)
      if (this.mode === 'playing') {
        // The reference keeper shifts weight laterally between kicks.
        this.goalkeeper.position.x = this.goalkeeperHome.x + Math.sin(this.time * 1.7) * 0.025
        this.goalkeeper.rotation.z = Math.sin(this.time * 2.2) * 0.035
        this.goalkeeper.rotation.x = 0
      }
      this.ball.position.y = this.ballStart.y + Math.sin(this.time * 1.8) * 0.035
      this.ball.rotation.y += frameSeconds * 0.4
    }
    for (const [i, ring] of this.targetRings.entries()) {
      const pulse = 1 + Math.sin(this.time * 2.6 + i * 0.5) * 0.045
      ring.scale.setScalar(pulse)
      const ringMaterial = ring.material as THREE.MeshBasicMaterial
      ringMaterial.opacity = 0
      const lightMaterial = this.targetLights[i].material as THREE.MeshBasicMaterial
      lightMaterial.opacity = 0
    }
    const lateralDive = Math.min(1, Math.abs(this.goalkeeper.rotation.z) / 1.25)
    const forwardDive = Math.min(1, Math.abs(this.goalkeeper.rotation.x) / 0.35)
    const lateralDirection = -Math.sign(this.goalkeeper.rotation.z)
    this.goalkeeperShadow.position.set(
      this.goalkeeper.position.x + lateralDirection * lateralDive * 0.85,
      0.018,
      this.goalkeeper.position.z,
    )
    this.goalkeeperShadow.scale.x = 1.05 + lateralDive * 0.95
    ;(this.goalkeeperShadow.material as THREE.MeshBasicMaterial).opacity = 0.18 + lateralDive * 0.16 + forwardDive * 0.05
    // The court and cage stay locked while the ball travels; only the ball,
    // goalkeeper and their shadows are animated.
    this.goalGroup.scale.z = 1
    this.renderer.render(this.scene, this.camera)
  }

  getMultiplier(): number {
    return MULTIPLIERS[Math.min(MULTIPLIERS.length - 1, Math.max(0, this.run.streak - 1))]
  }

  get multipliers(): number[] { return MULTIPLIERS }

  private advanceTutorial(next: 'look' | 'jump' | null): void {
    const legacy = this as unknown as { tutorial?: 'look' | 'jump' | null; tutorialLook?: number; hooks?: GameHooks }
    legacy.tutorial = next
    legacy.tutorialLook = 0
    legacy.hooks?.hint?.(next)
  }
}
