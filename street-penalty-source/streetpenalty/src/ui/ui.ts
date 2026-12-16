import type { Audio } from '../engine/audio'
import type { Country, Game, ShotResult } from '../game/game'

export type Screen = 'boot' | 'title' | 'countries' | 'hud' | 'result'
export type UiActions = {
  play(): void
  startTutorial(): void
  confirm(country: Country): void
  shoot(target: number): void
  retry(): void
  collect(): void
  home(): void
}

const iconAsset = (name: string): string => new URL(`../../assets/images/ui-icons/${name}.png`, import.meta.url).href
const imageIcon = (name: string, className = 'ui-icon-image'): string => `<img class="${className}" src="${iconAsset(name)}" alt="" aria-hidden="true">`
const AIM_RING_ASSET = iconAsset('aim-ring')
const TARGET_BALL_ASSET = iconAsset('target-ball')
const icons = {
  arrow: imageIcon('back'),
  sound: '<span class="ui-icon ui-icon-sound" aria-hidden="true"></span>',
  help: '?',
  menu: imageIcon('menu'),
  wallet: imageIcon('wallet'),
  coins: imageIcon('coins'),
  pause: '<svg class="pause-mark" viewBox="0 0 44 42" aria-hidden="true"><rect x="1" y="1" width="42" height="40" rx="9" fill="#ff394b" stroke="#111" stroke-width="2"/><path d="M16 12v18M28 12v18" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>',
  star: imageIcon('star'),
  fullscreen: imageIcon('fullscreen'),
  copy: imageIcon('copy'),
  flags: imageIcon('flags'),
  undo: imageIcon('undo'),
  handCoin: imageIcon('hand-coin'),
}
const BALL_ASSET = new URL('../../assets/images/ball_optimized.webp', import.meta.url).href
const STREET_SKYLINE_ASSET = new URL('../../assets/images/street-skyline.jpg', import.meta.url).href
const STREET_GARLAND_ASSET = new URL('../../assets/images/street-flags-garland.jpg', import.meta.url).href

export class Ui {
  screen: Screen = 'boot'
  private readonly root: HTMLElement
  private selected: Country | null = null
  private game?: Game
  private navRepeat = 0
  private resultFlashTimer?: number
  private collectFlashTimer?: number
  private promoTimer?: number
  private collectedAmount = 0
  private readonly clockStartedAt = Date.now()
  private pendingBet = 100
  private targetVisibilityClock = 0
  private readonly onRootClick = (event: MouseEvent): void => this.onClick(event)
  private readonly onRootInput = (event: Event): void => this.onInput(event)
  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.screen === 'hud') {
      if (this.root.querySelector('.screen-hud')?.classList.contains('is-bet-open')) this.closeBetPanel()
      else this.show('title')
    }
    if (this.screen === 'hud' && /^[1-9]$/.test(event.key)) this.actions.shoot(Number(event.key) - 1)
  }

  constructor(private readonly audio: Audio, private readonly actions: UiActions, away: Country, root: HTMLElement = document.getElementById('ui')!) {
    this.root = root
    this.root.style.setProperty('--ball-asset', `url("${BALL_ASSET}")`)
    this.root.style.setProperty('--progress-ball-asset', `url("${BALL_ASSET}")`)
    this.root.style.setProperty('--aim-ring-asset', `url("${AIM_RING_ASSET}")`)
    this.root.style.setProperty('--target-ball-asset', `url("${TARGET_BALL_ASSET}")`)
    this.root.style.setProperty('--street-skyline-asset', `url("${STREET_SKYLINE_ASSET}")`)
    this.root.style.setProperty('--street-garland-asset', `url("${STREET_GARLAND_ASSET}")`)
    void away
    this.root.innerHTML = this.template()
    this.root.addEventListener('click', this.onRootClick)
    this.root.addEventListener('input', this.onRootInput)
    window.addEventListener('keydown', this.onKeyDown)
    this.show('boot')
  }

  bindGame(game: Game): void { this.game = game; this.pendingBet = game.run.bet }

  destroy(): void {
    if (this.resultFlashTimer !== undefined) window.clearTimeout(this.resultFlashTimer)
    if (this.collectFlashTimer !== undefined) window.clearTimeout(this.collectFlashTimer)
    if (this.promoTimer !== undefined) window.clearTimeout(this.promoTimer)
    this.root.removeEventListener('click', this.onRootClick)
    this.root.removeEventListener('input', this.onRootInput)
    window.removeEventListener('keydown', this.onKeyDown)
    this.root.replaceChildren()
  }

  show(screen: Screen): void {
    if (screen !== 'hud' && this.resultFlashTimer !== undefined) {
      window.clearTimeout(this.resultFlashTimer)
      this.resultFlashTimer = undefined
    }
    if (screen !== 'hud' && this.collectFlashTimer !== undefined) {
      window.clearTimeout(this.collectFlashTimer)
      this.collectFlashTimer = undefined
      this.root.querySelector('.screen-hud')?.classList.remove('is-collecting')
    }
    if (screen !== 'hud') {
      this.root.querySelector('.screen-hud')?.classList.remove('is-gains-visible')
      this.root.querySelector('.screen-hud')?.classList.remove('is-bet-open')
      this.collectedAmount = 0
    }
    this.screen = screen
    if (screen === 'hud') this.targetVisibilityClock = 0
    for (const el of this.root.querySelectorAll<HTMLElement>('[data-screen]')) {
      const active = el.dataset.screen === screen
      el.classList.toggle('is-active', active)
      el.setAttribute('aria-hidden', String(!active))
    }
    this.root.dataset.activeScreen = screen
    if (screen === 'countries') this.renderCountries()
    if (screen === 'hud') {
      const targets = this.root.querySelector('.goal-targets')
      targets?.classList.remove('is-hints-visible')
      targets?.classList.toggle('is-result-visible', this.game?.mode === 'result')
      this.updateHud()
    }
  }

  setBootProgress(progress: number): void {
    const bar = this.root.querySelector<HTMLElement>('.boot-bar i')
    if (bar) bar.style.transform = `scaleX(${Math.max(0, Math.min(1, progress))})`
  }

  showIntroTutorial(): void { this.root.querySelector('.screen-hud')?.classList.add('is-intro-tutorial') }
  hideIntroTutorial(): void { this.root.querySelector('.screen-hud')?.classList.remove('is-intro-tutorial'); this.updateHud() }

  updateHud(): void {
    if (!this.game) return
    const game = this.game
    this.root.querySelector<HTMLElement>('.screen-hud')?.setAttribute('data-game-mode', game.mode)
    this.setText('.hud-home-name', game.selectedHome.name)
    this.setText('.hud-away-name', game.selectedAway.name)
    this.root.style.setProperty('--home-flag', `url("/flags/${game.selectedHome.code}.png")`)
    this.root.style.setProperty('--away-flag', `url("/flags/${game.selectedAway.code}.png")`)
    this.setText('.hud-balance', `VIRTUEL ${formatMoney(game.run.balance)}`)
    this.setText('.hud-bet', `VIRTUEL ${formatMoney(game.run.bet)}`)
    this.setText('.hud-time', this.gameClock())
    this.setText('.hud-streak', `${game.getMultiplier()}x`)
    this.setText('.gains-amount', formatMoney(game.run.streak > 0 ? game.run.bet * game.getMultiplier() : 0))
    const gainBar = this.root.querySelector('.hud-gains')
    gainBar?.classList.toggle('has-gains', game.run.streak > 0)
    const progress = Math.min(1, game.run.streak / 5)
    const fill = this.root.querySelector<HTMLElement>('.progress-fill')
    if (fill) fill.style.width = `${progress * 100}%`
    this.root.querySelectorAll<HTMLElement>('.progress-dot').forEach((dot, i) => dot.classList.toggle('is-on', i < game.run.streak))
    this.root.querySelectorAll<HTMLElement>('.target-button').forEach((button, i) => {
      const resolved = game.run.target === i && game.mode === 'result'
      button.classList.toggle('is-hit', resolved && game.run.lastSuccess)
      button.classList.toggle('is-goal', resolved && game.run.lastSuccess)
      button.classList.toggle('is-miss', resolved && !game.run.lastSuccess)
    })
    const collectButton = this.root.querySelector<HTMLButtonElement>('[data-action="collect"]')
    if (collectButton) collectButton.disabled = game.mode !== 'playing' || game.run.streak <= 0
  }

  showResult(result: ShotResult): void {
    this.setText('.result-title', result.success ? 'BUT !' : 'ARRÊT')
    this.setText('.result-copy', result.success ? `Belle frappe dans la zone ${result.target + 1}.` : 'Le gardien a repoussé le ballon.')
    this.setText('.result-balance', `VIRTUEL ${formatMoney(result.balance)}`)
    this.setText('.result-multiplier', result.success ? `Série ${result.streak} · ${this.game?.getMultiplier()}x` : 'La série repart à zéro')
    this.root.querySelector<HTMLElement>('.result-card')?.classList.toggle('is-miss', !result.success)
    this.show('hud')
    if (this.resultFlashTimer !== undefined) window.clearTimeout(this.resultFlashTimer)
    this.root.querySelector('.goal-targets')?.classList.add('is-result-visible')
    this.resultFlashTimer = undefined
  }

  showCollect(amount: number): void {
    this.show('hud')
    this.setText('.collect-amount', String(Math.round(amount)))
    this.setText('.gains-amount', formatMoney(amount))
    this.collectedAmount = amount
    this.root.querySelector('.screen-hud')?.classList.add('is-collecting')
    if (this.collectFlashTimer !== undefined) window.clearTimeout(this.collectFlashTimer)
    this.collectFlashTimer = window.setTimeout(() => {
      this.collectFlashTimer = undefined
      this.game?.finishCollection()
      const hud = this.root.querySelector('.screen-hud')
      hud?.classList.remove('is-collecting')
      hud?.classList.add('is-gains-visible')
      this.updateHud()
    }, 2000)
  }

  private onClick(event: MouseEvent): void {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-action], [data-country], [data-target]')
    if (!target) return
    this.audio.unlock()
    void this.audio.loadGenerated().catch(error => console.warn('Generated audio unavailable', error))
    if (target.dataset.country) {
      const country = this.game?.countries.find(c => c.code === target.dataset.country)
      if (!country) return
      this.selected = country
      this.root.querySelectorAll('[data-country]').forEach(el => el.classList.toggle('is-selected', (el as HTMLElement).dataset.country === country.code))
      const button = this.root.querySelector<HTMLButtonElement>('[data-action="confirm-country"]')
      if (button) button.disabled = false
      return
    }
    if (target.dataset.target) {
      // The reference keeps the target layer locked while the resolved ball
      // returns to the foreground. A new shot starts only after READY again.
      if (this.game?.mode !== 'playing') return
      this.root.querySelector('.goal-targets')?.classList.remove('is-result-visible')
      this.root.querySelector('.goal-targets')?.classList.remove('is-hints-visible')
      this.actions.shoot(Number(target.dataset.target))
      return
    }
    switch (target.dataset.action) {
      case 'play': this.actions.play(); break
      case 'tutorial-start': this.actions.startTutorial(); break
      case 'confirm-country': if (this.selected) this.actions.confirm(this.selected); break
      case 'retry': this.actions.retry(); break
      case 'collect': this.actions.collect(); break
      case 'home': this.actions.home(); break
      case 'next-shot': this.actions.retry(); break
      case 'help': this.root.querySelector('.tutorial')?.classList.toggle('is-open'); break
      case 'promo-close':
      case 'promo-play':
      case 'promo-deposit': this.root.querySelector('.screen-hud')?.classList.remove('is-promo-open'); break
      case 'menu-open': this.root.querySelector('.screen-hud')?.classList.add('is-menu-open'); break
      case 'menu-close': this.root.querySelector('.screen-hud')?.classList.remove('is-menu-open', 'is-exit-open'); break
      case 'menu-exit': this.root.querySelector('.screen-hud')?.classList.add('is-exit-open'); break
      case 'exit-cancel': this.root.querySelector('.screen-hud')?.classList.remove('is-exit-open'); break
      case 'exit-confirm': this.root.querySelector('.screen-hud')?.classList.remove('is-menu-open', 'is-exit-open'); this.actions.home(); break
      case 'menu-bet': this.root.querySelector('.screen-hud')?.classList.remove('is-menu-open'); this.openBetPanel(); break
      case 'bet-open': this.openBetPanel(); break
      case 'bet-close': this.closeBetPanel(); break
      case 'bet-confirm':
        if (this.game) this.game.run.bet = this.pendingBet
        this.closeBetPanel()
        this.updateHud()
        break
      case 'fullscreen':
        if (document.fullscreenElement) void document.exitFullscreen()
        else void document.documentElement.requestFullscreen?.().catch(() => undefined)
        break
    }
  }

  private onInput(event: Event): void {
    const input = event.target
    if (!(input instanceof HTMLInputElement) || input.dataset.control !== 'bet-slider') return
    this.pendingBet = Math.max(1, Math.min(1000, Number(input.value)))
    this.setText('.bet-pending-value', `VIRTUEL ${formatMoney(this.pendingBet)}`)
  }

  private openBetPanel(): void {
    if (this.game?.mode !== 'playing') return
    this.pendingBet = this.game.run.bet
    const slider = this.root.querySelector<HTMLInputElement>('[data-control="bet-slider"]')
    if (slider) slider.value = String(this.pendingBet)
    this.setText('.bet-pending-value', `VIRTUEL ${formatMoney(this.pendingBet)}`)
    this.root.querySelector('.screen-hud')?.classList.add('is-bet-open')
  }

  private closeBetPanel(): void {
    this.root.querySelector('.screen-hud')?.classList.remove('is-bet-open')
  }

  private gameClock(): string {
    const minute = (47 + Math.floor((Date.now() - this.clockStartedAt) / 36_000)) % 60
    return `19:${String(minute).padStart(2, '0')}`
  }

  private renderCountries(): void {
    if (!this.game) return
    const grid = this.root.querySelector('.country-grid')!
    grid.innerHTML = this.game.countries.map(country => `<button class="country-card ${this.selected?.code === country.code ? 'is-selected' : ''}" data-country="${country.code}" aria-label="Choisir ${country.name}"><img class="flag-image" src="/flags/${country.code}.png" alt="" /><span class="country-name">${country.name}</span></button>`).join('')
    const confirm = this.root.querySelector<HTMLButtonElement>('[data-action="confirm-country"]')
    if (confirm) confirm.disabled = !this.selected
  }

  private setText(selector: string, value: string): void { const el = this.root.querySelector(selector); if (el) el.textContent = value }

  private template(): string {
    return `
<section class="screen screen-boot is-active" data-screen="boot" aria-label="Chargement de Street Penalty"><div class="evoplay-brand" aria-label="EVOPLAY"><svg class="evoplay-symbol" viewBox="0 0 64 64" aria-hidden="true"><path d="M5 15 59 1 50 17 5 28zM5 33l42-10-8 15-34 7zM5 51h31l-7 12H5z"/></svg><span>EVOPLAY</span></div><div class="boot-bar" role="progressbar" aria-label="Chargement" aria-valuemin="0" aria-valuemax="100"><i></i></div></section>
<section class="screen screen-title" data-screen="title"><div class="sky-wash"></div><div class="title-topline"><span class="mini-brand">SP<span class="brand-dot"></span></span><span class="top-icons">${icons.sound} ${icons.help} <span class="ui-icon ui-icon-fullscreen" aria-hidden="true"></span></span></div><div class="title-panel"><span class="eyebrow">PENALTY SHOOT-OUT</span><h1>STREET<br><strong>PENALTY</strong></h1><p>Choisissez une place pour votre tir et cliquez pour marquer ! Plus la série d'objectifs est longue, plus les gains sont importants !</p><button class="big-play" data-action="play"><span class="play-mark" aria-hidden="true"></span> PLAY</button></div><div class="home-players"></div><div class="tutorial"><button class="tutorial-close" data-action="help">?</button><strong>COMMENT JOUER</strong><span>Choisissez une place, visez une zone et frappez le ballon. Chaque but fait progresser le multiplicateur.</span><label class="tutorial-dismiss"><input type="checkbox"> Ne pas afficher la prochaine fois</label></div></section>
<section class="screen screen-countries" data-screen="countries"><div class="topbar"><button class="icon-button" data-action="home">${icons.arrow}</button><h2>FAITES VOTRE CHOIX</h2><span class="top-icons">${icons.sound} <span class="ui-icon ui-icon-fullscreen" aria-hidden="true"></span></span></div><div class="country-sheet"><div class="country-grid"></div></div><button class="confirm-button" data-action="confirm-country" disabled><b>✓</b><span>CONFIRMER</span></button></section>
<section class="screen screen-hud" data-screen="hud"><div class="hud-utility"><button class="hud-utility-back" data-action="home" aria-label="Retour au menu">${icons.arrow}</button><span class="hud-pause-badge" aria-label="Pause">${icons.pause}</span><span class="hud-utility-star" aria-hidden="true">${icons.star}</span><button class="hud-utility-fullscreen" data-action="fullscreen" aria-label="Plein écran">${icons.fullscreen}</button></div><div class="hud-top"><div><div class="hud-label">Penalty Shoot-out: Street</div><div class="matchup"><strong class="hud-home-name">SERBIE</strong><span>VS</span><strong class="hud-away-name">ESPAGNE</strong></div></div><div class="hud-time">19:47</div></div><div class="progress"><div class="progress-fill"></div>${[2,4,12,20,32].map((n, i) => `<div class="progress-stop"><span class="progress-dot ${i === 0 ? 'is-on' : ''}"></span><b>x${n}</b></div>`).join('')}</div><div class="goal-targets">${Array.from({ length: 9 }, (_, i) => i).map((i) => `<button class="target-button" data-target="${i}" aria-label="Tirer sur la cible ${i + 1}"><span class="target-ball" aria-hidden="true"></span></button>`).join('')}</div><div class="shot-ball" aria-hidden="true"></div><div class="aim-ring" aria-hidden="true"></div><div class="hud-quick-icons"><span>${icons.copy}</span><span>${icons.flags}</span></div><div class="hud-side left"><span>${icons.undo}</span><button class="hud-bet-open" data-action="bet-open" aria-label="Paramètres de pari">${icons.coins}</button></div><div class="hud-side right"><button class="hud-collect" data-action="collect" aria-label="Récupérer les gains" disabled>${icons.handCoin}</button><button data-action="menu-open" aria-label="Menu principal">${icons.menu}</button></div><div class="hud-gains" aria-live="polite"><svg class="gains-trophy" viewBox="0 0 32 32" aria-hidden="true"><path d="M9 4h14v6c0 5-3 9-7 9s-7-4-7-9V4ZM9 7H4v2c0 4 2 6 6 6m13-8h5v2c0 4-2 6-6 6M14 19h4v6h6v3H8v-3h6z"/></svg><span class="gains-label">GAINS</span><b>VIRTUEL <span class="gains-amount">0,00</span></b></div><div class="hud-footer"><span>${icons.wallet} <b class="hud-balance">VIRTUEL 100 000,00</b></span><span>${icons.coins} <b class="hud-bet">VIRTUEL 100,00</b></span></div><div class="streak-badge"><small>SÉRIE</small><b class="hud-streak">2x</b></div><div class="bet-curtain" data-action="bet-close" aria-hidden="true"></div><section class="bet-panel" role="dialog" aria-modal="true" aria-labelledby="bet-title"><header><h2 id="bet-title">Paramètres de pari</h2><button data-action="bet-close" aria-label="Fermer">×</button></header><div class="bet-value-row"><span class="bet-min">Min<br><b>1</b></span><output class="bet-pending-value">VIRTUEL 100,00</output><span class="bet-max">Max<br><b>1000</b></span></div><input class="bet-slider" data-control="bet-slider" type="range" min="1" max="1000" step="1" value="100" aria-label="Montant du pari"><button class="bet-confirm" data-action="bet-confirm">Confirmer</button></section><div class="collect-curtain" aria-hidden="true"></div><div class="collect-banner" role="status" aria-live="polite"><span class="collect-amount">0</span><strong>RAMASSER</strong></div><div class="menu-curtain" data-action="menu-close"></div><section class="menu-panel" role="dialog" aria-modal="true"><button data-action="menu-close" aria-label="Fermer">×</button><h2>Menu</h2><button data-action="menu-rules">Règles</button><button data-action="menu-history">Historique</button><button data-action="menu-bet">Paramètres</button><button data-action="menu-exit">Quitter</button></section><section class="exit-panel" role="dialog" aria-modal="true"><h2>Voulez-vous vraiment quitter ?</h2><div><button data-action="exit-cancel">Annuler</button><button data-action="exit-confirm">Quitter</button></div></section><section class="promo-panel" role="dialog" aria-modal="true"><button data-action="promo-close" aria-label="Fermer">×</button><h2>Jouez pour vrai</h2><p>Vous voulez vraiment gagner ? Placez des paris en argent réel !</p><div><button data-action="promo-play">Jouer</button><button data-action="promo-deposit">Dépôt</button></div></section><section class="intro-tutorial" aria-label="Tutoriel"><p>Choisissez un pays, placez votre pari et cliquez<br>pour marquer ! Plus la série d’objectifs est longue,<br>plus les gains sont importants !</p><button class="intro-play" data-action="tutorial-start"><span class="play-mark" aria-hidden="true"></span></button><label><input type="checkbox"> Ne pas afficher la prochaine fois</label></section></section><section class="screen screen-result" data-screen="result"><div class="result-card"><div class="result-ball" aria-hidden="true"></div><div class="result-kicker">RÉSULTAT DU TIR</div><h2 class="result-title">BUT !</h2><p class="result-copy"></p><div class="result-stat"><span>SOLDE VIRTUEL</span><b class="result-balance"></b></div><div class="result-stat"><span>MULTIPLICATEUR</span><b class="result-multiplier"></b></div><div class="result-actions"><button class="big-play" data-action="next-shot">TIR SUIVANT</button><button class="outline-button" data-action="home">RETOUR AU MENU</button></div></div></section>`
  }

  frame(frameSeconds: number): void {
    if (this.screen === 'hud') {
      const targets = this.root.querySelector('.goal-targets')
      const canCycleTargets = this.game?.mode === 'playing'
      if (canCycleTargets) this.targetVisibilityClock = (this.targetVisibilityClock + frameSeconds) % 10
      targets?.classList.toggle('is-cycle-hidden', Boolean(canCycleTargets && this.targetVisibilityClock >= 5))
      targets?.classList.remove('is-hints-visible')
      targets?.classList.toggle('is-result-visible', this.game?.mode === 'result')
      targets?.classList.toggle('is-returning', this.game?.mode === 'returning')
      if (this.game?.mode !== 'playing' && this.game?.mode !== 'collecting' && this.collectedAmount > 0) {
        this.root.querySelector('.screen-hud')?.classList.remove('is-gains-visible')
        this.collectedAmount = 0
      }
      this.updateHud()
    }
    const legacy = this as unknown as { input?: { method: string; move: { x: number; y: number }; consume: (action: string) => boolean }; moveFocus?: (direction: 1 | -1) => void; navRepeat?: number }
    if (legacy.input?.method !== 'gamepad') return
    legacy.navRepeat = Math.max(0, (legacy.navRepeat ?? this.navRepeat) - frameSeconds)
    if (Math.abs(legacy.input.move.y) > 0.6 && (legacy.navRepeat ?? 0) <= 0) {
      legacy.moveFocus?.(legacy.input.move.y < 0 ? 1 : -1)
      legacy.navRepeat = 0.22
    }
    if (legacy.input.consume('confirm')) (document.activeElement as HTMLElement | null)?.click()
  }
}

function formatMoney(value: number): string { return value.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }
