import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const base = 'http://127.0.0.1:4173/'
const out = '/home/ubuntu/streetpenalty_visual_tests'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
const context = await browser.newContext({ viewport: { width: 416, height: 848 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'fr-FR' })
const page = await context.newPage()
const errors = []
page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
page.on('pageerror', err => errors.push(String(err)))
page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) errors.push(`HTTP ${r.status()} ${r.url()}`) })

async function shot(name) {
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true })
  const state = await page.evaluate(() => {
    const g = window.__game?.game
    const targets = document.querySelector('.goal-targets')
    const ball = g?.['ball']
    return {
      mode: g?.mode,
      target: g?.run?.target,
      streak: g?.run?.streak,
      success: g?.run?.lastSuccess,
      ball: ball ? { visible: ball.visible, x: +ball.position.x.toFixed(3), y: +ball.position.y.toFixed(3), z: +ball.position.z.toFixed(3), scale: +ball.scale.x.toFixed(3) } : null,
      targets: targets ? { opacity: getComputedStyle(targets).opacity, visibility: getComputedStyle(targets).visibility, returning: targets.classList.contains('is-returning') } : null,
    }
  })
  console.log(name, JSON.stringify(state))
  return state
}

async function freezeAt(mode) {
  await page.waitForFunction(expected => {
    const game = window.__game?.game
    if (game?.mode !== expected) return false
    if (!game.__visualOriginalStep) {
      game.__visualOriginalStep = game.step
      game.step = () => {}
    }
    return true
  }, mode)
}

async function resume() {
  await page.evaluate(() => {
    const game = window.__game?.game
    if (game?.__visualOriginalStep) {
      game.step = game.__visualOriginalStep
      delete game.__visualOriginalStep
    }
  })
}

try {
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-screen="hud"].is-active', { timeout: 10000 })
  await page.waitForSelector('.screen-hud.is-intro-tutorial')
  await shot('01-tutorial-after-loading')
  await page.locator('[data-action="tutorial-start"]').click()
  await page.evaluate(() => window.__game.ui.show('countries'))
  await page.waitForSelector('[data-screen="countries"].is-active')
  await shot('02-country-selection')
  await page.locator('[data-country="fr"]').click()
  await shot('03-country-france-selected')
  await page.locator('[data-action="confirm-country"]').click()
  await page.waitForSelector('[data-screen="hud"].is-active')
  await page.waitForFunction(() => window.__game?.game?.mode === 'playing')
  await page.waitForTimeout(450)
  await shot('04-ready-targets')

  await page.locator('[data-target="0"]').click({ force: true })
  await page.waitForTimeout(220)
  await shot('05-shot-flight')
  await freezeAt('result')
  await shot('06-result-goal')
  await resume()
  await freezeAt('returning')
  await shot('07-ball-returning')
  await resume()
  await page.waitForFunction(() => window.__game?.game?.mode === 'playing' && window.__game?.game?.run?.target === -1)
  await page.waitForTimeout(180)
  await shot('08-ready-after-return')

  await page.locator('[data-target="6"]').click({ force: true })
  await freezeAt('result')
  await shot('09-result-save')
  await resume()
  await freezeAt('returning')
  await shot('10-ball-returning-after-save')
  await resume()
  await page.waitForFunction(() => window.__game?.game?.mode === 'playing' && window.__game?.game?.run?.target === -1)
  await shot('11-ready-after-save')

  if (errors.length) throw new Error(`browser errors:\n${errors.join('\n')}`)
  console.log(JSON.stringify({ ok: true, output: out, errors }, null, 2))
} finally {
  await context.close()
  await browser.close()
}
