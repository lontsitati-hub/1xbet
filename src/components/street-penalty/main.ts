import './styles/main.css'
import { Audio } from './engine/audio'
import { Input } from './engine/input'
import { GameLoop } from './engine/loop'
import { Renderer, suggestQuality } from './engine/renderer'
import { Game } from './game/game'
import { Ui } from './ui/ui'

async function boot(): Promise<void> {
  const canvas = document.querySelector<HTMLCanvasElement>('#game')!
  const input = new Input(canvas)
  const audio = new Audio()
  const renderer = new Renderer(canvas, suggestQuality())
  let ui: Ui
  const game = new Game(renderer, input, audio, { result: result => ui.showResult(result) })
  ui = new Ui(audio, {
    play: () => ui.show('countries'),
    startTutorial: () => { game.begin(); ui.hideIntroTutorial() },
    confirm: country => { game.begin(country, game.selectedAway); ui.show('hud') },
    shoot: target => game.shoot(target),
    retry: () => { game.restartRound(); ui.show('hud') },
    collect: () => { const amount = game.collect(); if (amount > 0) ui.showCollect(amount) },
    home: () => { game.toTitle(); ui.show('title') },
  }, game.selectedAway)
  ui.bindGame(game)
  // Match the reference startup: black EVOPLAY loading screen first, then the
  // in-game tutorial HUD with targets, keeper and the Play prompt.
  game.begin()
  ui.show('boot')
  ui.setBootProgress(0)
  const bootStarted = performance.now()
  const bootLeadIn = 100
  const bootDuration = 900
  const bootTimer = window.setInterval(() => {
    ui.setBootProgress(Math.min(1, Math.max(0, (performance.now() - bootStarted - bootLeadIn) / bootDuration)))
  }, 50)
  window.setTimeout(() => {
    window.clearInterval(bootTimer)
    ui.setBootProgress(1)
    ui.show('hud')
    ui.showIntroTutorial()
  }, bootLeadIn + bootDuration)

  const loop = new GameLoop({
    beforeFrame: seconds => input.update(seconds),
    step: dt => game.step(dt),
    render: (alpha, seconds) => { ui.frame(seconds); game.render(alpha, seconds) },
  })
  loop.start()
  ;(window as unknown as { __game: unknown }).__game = { game, ui, input }
  document.documentElement.lang = 'fr'
  document.body.classList.toggle('has-touch', matchMedia('(pointer: coarse)').matches)
  void audio
}

boot().catch(error => {
  console.error(error)
  const root = document.getElementById('ui')
  if (root) root.innerHTML = `<div class="fatal">Impossible de lancer le jeu : ${String(error?.message ?? error).replace(/[<>&]/g, '')}</div>`
})
