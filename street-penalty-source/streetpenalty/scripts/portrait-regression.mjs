import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const port = 4370 + Math.floor(Math.random() * 500)
const url = `http://127.0.0.1:${port}/`
const out = process.env.SHOTS_DIR ?? '/home/ubuntu/streetpenalty-work'
const executablePath = process.env.CHROMIUM_PATH ?? '/usr/bin/chromium'
mkdirSync(out, { recursive: true })
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' })
let browser
const errors = []

async function waitForServer() {
  for (let i = 0; i < 80; i += 1) {
    try { if ((await fetch(url)).ok) return } catch {}
    await new Promise(resolve => setTimeout(resolve, 250))
  }
  throw new Error('Vite preview did not start')
}

try {
  await waitForServer()
  browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-dev-shm-usage', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
  const context = await browser.newContext({ viewport: { width: 416, height: 848 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'fr-FR' })
  const page = await context.newPage()
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('pageerror', error => errors.push(String(error)))
  page.on('response', response => { if (response.status() >= 400 && !response.url().endsWith('/favicon.ico')) errors.push(`HTTP ${response.status()} ${response.url()}`) })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-screen="hud"].is-active', { timeout: 20_000 })
  await page.waitForFunction(() => window.__game?.game?.mode === 'playing')
  await page.waitForFunction(() => ['L_Upperarm', 'L_Forearm', 'L_Hand', 'R_Upperarm', 'R_Forearm', 'R_Hand'].every(name => window.__game?.game?.['goalkeeperArmBones']?.has(name)), { timeout: 10_000 })
  await page.waitForTimeout(350)

  const initial = await page.evaluate(() => {
    const game = window.__game.game
    return {
      activeScreen: document.querySelector('.screen-hud')?.classList.contains('is-active') ? 'hud' : 'other',
      mode: game.mode,
      balance: game.run.balance,
      bet: game.run.bet,
      home: document.querySelector('.hud-home-name')?.textContent?.trim(),
      away: document.querySelector('.hud-away-name')?.textContent?.trim(),
      clock: document.querySelector('.hud-time')?.textContent?.trim(),
      ballOpacity: getComputedStyle(document.querySelector('.target-button .target-ball')).opacity,
      keeperArmRest: Object.fromEntries(['L_Upperarm', 'L_Forearm', 'L_Hand', 'R_Upperarm', 'R_Forearm', 'R_Hand'].map(name => { const q = game['goalkeeperArmRest'].get(name); return [name, Math.atan2(2 * (q.w * q.z + q.x * q.y), 1 - 2 * (q.y * q.y + q.z * q.z))] })),
      backdrop: [...performance.getEntriesByType('resource')].find(entry => entry.name.includes('street-court-backdrop-optimized'))?.name ?? null,
    }
  })
  if (initial.activeScreen !== 'hud' || initial.mode !== 'playing') throw new Error(`unexpected startup state: ${JSON.stringify(initial)}`)
  if (initial.home !== 'SERBIE' || initial.away !== 'ESPAGNE') throw new Error(`unexpected default match: ${JSON.stringify(initial)}`)
  const hudCopy = await page.locator('.screen-hud').innerText()
  if (/DEMO|DÉMO/.test(hudCopy) || !hudCopy.includes('VIRTUEL')) throw new Error(`virtual balance labels incorrect: ${hudCopy}`)
  if (await page.locator('.goal-targets .target-button').count() !== 9) throw new Error('all nine target trajectories should be selectable')
  await page.evaluate(() => window.__game.ui.frame(5))
  if (!(await page.locator('.goal-targets').evaluate(element => element.classList.contains('is-cycle-hidden')))) throw new Error('target markers should hide after five seconds')
  await page.evaluate(() => window.__game.ui.frame(5))
  if (await page.locator('.goal-targets').evaluate(element => element.classList.contains('is-cycle-hidden'))) throw new Error('target markers should reappear after the next five seconds')
  await page.screenshot({ path: `${out}/final-portrait-match.png` })

  await page.locator('[data-action="bet-open"]').click()
  await page.waitForSelector('.screen-hud.is-bet-open .bet-panel')
  await page.screenshot({ path: `${out}/final-portrait-bet.png` })
  await page.locator('[data-control="bet-slider"]').evaluate(element => {
    element.value = '250'
    element.dispatchEvent(new Event('input', { bubbles: true }))
  })
  const pending = await page.locator('.bet-pending-value').textContent()
  const unchangedBet = await page.locator('.hud-bet').textContent()
  if (!pending?.includes('250') || !unchangedBet?.includes('100')) throw new Error(`bet changed before confirmation: pending=${pending}; active=${unchangedBet}`)
  await page.locator('[data-action="bet-confirm"]').click()
  if (!((await page.locator('.hud-bet').textContent()) ?? '').includes('250')) throw new Error('confirmed bet was not applied')
  await page.locator('[data-action="bet-open"]').click()
  await page.locator('[data-control="bet-slider"]').evaluate(element => {
    element.value = '100'
    element.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await page.locator('[data-action="bet-confirm"]').click()

  const shootAndCapture = async (name, expectedSuccess, targetIndex = 0, flightCaptureName = null, flightCaptureTime = 0.82, expectLeftArmDive = false) => {
    // Pin this test shot's keeper read only; production gameplay remains random.
    await page.evaluate(({ target, shouldScore }) => {
      const sample = shouldScore ? (target + 4) % 9 : target
      const originalRandom = Math.random
      Math.random = () => (sample + 0.5) / 9
      try { document.querySelector(`[data-target="${target}"]`).click() }
      finally { Math.random = originalRandom }
    }, { target: targetIndex, shouldScore: expectedSuccess })
    if (flightCaptureName) {
      await page.waitForFunction(time => {
        const game = window.__game.game
        if (game.mode !== 'shooting' || game['shotTime'] < time) return false
        game['smokeOriginalStep'] = game.step
        game.step = () => {}
        return true
      }, flightCaptureTime, { timeout: 5_000, polling: 'raf' })
      const flightState = await page.evaluate(() => {
        const game = window.__game.game
        return {
          keeperTilt: game['goalkeeper'].rotation.z,
          ballScale: game['ball'].scale.x,
          trailVisible: game['savedBallTrail'].visible,
          progress: game['shotTime'] / game['shotDuration'],
          armAngles: Object.fromEntries(['L_Upperarm', 'L_Forearm', 'L_Hand'].map(name => [name, game['goalkeeperArmBones'].get(name).rotation.z])),
        }
      })
      if (flightState.progress < 0.96 && !flightState.trailVisible) {
        await page.evaluate(() => { const game = window.__game.game; game.step = game['smokeOriginalStep']; delete game['smokeOriginalStep'] })
        throw new Error(`${name}: a short motion trail should be visible before the final approach ${JSON.stringify(flightState)}`)
      }
      if (flightState.progress >= 0.96 && flightState.trailVisible) {
        await page.evaluate(() => { const game = window.__game.game; game.step = game['smokeOriginalStep']; delete game['smokeOriginalStep'] })
        throw new Error(`${name}: motion trail should fade before contact ${JSON.stringify(flightState)}`)
      }
      if (flightCaptureTime < 0.6 && (Math.abs(flightState.keeperTilt) > 0.05 || flightState.ballScale < 0.3)) {
        await page.evaluate(() => { const game = window.__game.game; game.step = game['smokeOriginalStep']; delete game['smokeOriginalStep'] })
        throw new Error(`${name}: keeper should still be set as the ball crosses the foreground ${JSON.stringify(flightState)}`)
      }
      if (expectLeftArmDive && (Math.abs(flightState.armAngles.L_Upperarm - initial.keeperArmRest.L_Upperarm) < 0.25 || Math.abs(flightState.armAngles.L_Forearm - initial.keeperArmRest.L_Forearm) < 0.25)) {
        await page.evaluate(() => { const game = window.__game.game; game.step = game['smokeOriginalStep']; delete game['smokeOriginalStep'] })
        throw new Error(`${name}: the leading shoulder and forearm should articulate during the dive ${JSON.stringify(flightState)}`)
      }
      await page.screenshot({ path: `${out}/${flightCaptureName}` })
      await page.evaluate(() => { const game = window.__game.game; game.step = game['smokeOriginalStep']; delete game['smokeOriginalStep'] })
    }
    await page.waitForFunction(() => window.__game.game.mode === 'result', { timeout: 5_000 })
    const result = await page.evaluate(() => ({ success: window.__game.game.run.lastSuccess, balance: window.__game.game.run.balance, mode: window.__game.game.mode, trailVisible: window.__game.game['savedBallTrail'].visible, ballPosition: { x: window.__game.game['ball'].position.x, y: window.__game.game['ball'].position.y, z: window.__game.game['ball'].position.z } }))
    if (result.success !== expectedSuccess) throw new Error(`${name}: expected success=${expectedSuccess}, got ${JSON.stringify(result)}`)
    if (result.trailVisible) throw new Error(`${name}: motion trail should disappear at the result ${JSON.stringify(result)}`)
    if (!expectedSuccess && result.ballPosition.z > 0) throw new Error(`${name}: saved ball returned to the foreground before the result ${JSON.stringify(result)}`)
    if (expectedSuccess && targetIndex === 0 && (result.ballPosition.x < -1.7 || result.ballPosition.x > -1.2 || result.ballPosition.y < 1.2 || result.ballPosition.y > 1.9 || result.ballPosition.z < -2.1 || result.ballPosition.z > -1.8)) {
      throw new Error(`${name}: upper-corner ball did not finish beneath the green target zone ${JSON.stringify(result.ballPosition)}`)
    }
    await page.screenshot({ path: `${out}/${name}` })
    if (expectLeftArmDive) {
      await page.evaluate(() => {
        const game = window.__game.game
        const original = game.step
        game['smokeResetStep'] = original
        game['smokeResetPoseCaptured'] = null
        game.step = function (dt) {
          original.call(this, dt)
          if (this.mode === 'playing' && this.run.target === -1 && !this['smokeResetPoseCaptured']) {
            this['smokeResetPoseCaptured'] = Object.fromEntries(['L_Upperarm', 'L_Forearm', 'L_Hand'].map(name => [name, this['goalkeeperArmBones'].get(name).quaternion.angleTo(this['goalkeeperArmRest'].get(name))]))
          }
        }
      })
    }
    await page.waitForFunction(() => window.__game.game.mode === 'playing' && window.__game.game.run.target === -1, { timeout: 5_000 })
    if (expectLeftArmDive) {
      const resetAngles = await page.waitForFunction(() => window.__game.game['smokeResetPoseCaptured'], { timeout: 1_000 }).then(handle => handle.jsonValue())
      await page.evaluate(() => { const game = window.__game.game; game.step = game['smokeResetStep']; delete game['smokeResetStep']; delete game['smokeResetPoseCaptured'] })
      if (Object.values(resetAngles).some(angle => angle > 0.05)) throw new Error(`${name}: goalkeeper arm pose did not reset ${JSON.stringify(resetAngles)}`)
    }
    return result
  }

  const goal = await shootAndCapture('final-portrait-goal.png', true, 0, 'final-portrait-shot-approach.png', 0.48)
  const goalDive = await shootAndCapture('final-portrait-goal-dive.png', true, 0, 'final-portrait-goal-dive-flight.png', 0.75, true)
  const save = await shootAndCapture('final-portrait-save.png', false, 5, 'final-portrait-save-flight.png')
  await page.locator('.hud-utility-back').click()
  await page.waitForSelector('[data-screen="title"].is-active')
  await page.locator('[data-screen="title"] [data-action="play"]').click()
  await page.waitForSelector('[data-screen="countries"].is-active')
  await page.screenshot({ path: `${out}/final-portrait-countries.png` })
  if (errors.length) throw new Error(`browser errors:\n  ${errors.join('\n  ')}`)
  console.log(JSON.stringify({ status: 'OK', initial, goal, goalDive, save, menu: 'title and country picker accessible', captures: ['final-portrait-match.png', 'final-portrait-bet.png', 'final-portrait-shot-approach.png', 'final-portrait-goal.png', 'final-portrait-goal-dive-flight.png', 'final-portrait-goal-dive.png', 'final-portrait-save-flight.png', 'final-portrait-save.png', 'final-portrait-countries.png'].map(name => `${out}/${name}`) }, null, 2))
  await context.close()
} catch (error) {
  console.error(`portrait-regression: FAIL — ${error?.stack ?? error}`)
  process.exitCode = 1
} finally {
  await browser?.close().catch(() => {})
  server.kill('SIGTERM')
}
