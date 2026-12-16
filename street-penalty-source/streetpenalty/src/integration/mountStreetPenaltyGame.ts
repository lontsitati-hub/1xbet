import { Audio } from '../engine/audio'
import { Input } from '../engine/input'
import { GameLoop } from '../engine/loop'
import { Renderer, suggestQuality } from '../engine/renderer'
import type { Quality } from '../engine/save'
import { Game, type Country, type ShotResult } from '../game/game'
import { Ui } from '../ui/ui'

export type StreetPenaltyMountOptions = {
  quality?: Quality
  away?: Country
  onResult?: (result: ShotResult) => void
  onCollect?: (amount: number) => void
}

export type StreetPenaltySession = {
  game: Game
  ui: Ui
  input: Input
  audio: Audio
  loop: GameLoop
  destroy(): void
}

/** Mounts the game into any DOM element. React only needs to own the element lifecycle. */
export function mountStreetPenaltyGame(root: HTMLElement, options: StreetPenaltyMountOptions = {}): StreetPenaltySession {
  root.replaceChildren()
  root.classList.add('street-penalty-root')
  const canvas = document.createElement('canvas')
  canvas.id = 'game'
  const uiRoot = document.createElement('div')
  uiRoot.id = 'ui'
  root.append(canvas, uiRoot)

  const input = new Input(canvas)
  const audio = new Audio()
  const renderer = new Renderer(canvas, options.quality ?? suggestQuality())
  let ui!: Ui
  const game = new Game(renderer, input, audio, {
    result: result => {
      ui.showResult(result)
      options.onResult?.(result)
    },
  })
  ui = new Ui(audio, {
    play: () => ui.show('countries'),
    startTutorial: () => { game.begin(); ui.hideIntroTutorial() },
    confirm: country => { game.begin(country, game.selectedAway); ui.show('hud') },
    shoot: target => game.shoot(target),
    retry: () => { game.restartRound(); ui.show('hud') },
    collect: () => { const amount = game.collect(); if (amount > 0) { ui.showCollect(amount); options.onCollect?.(amount) } },
    home: () => { game.toTitle(); ui.show('title') },
  }, options.away ?? game.selectedAway, uiRoot)
  ui.bindGame(game)
  ui.show('title')

  const loop = new GameLoop({
    beforeFrame: seconds => input.update(seconds),
    step: dt => game.step(dt),
    render: (alpha, seconds) => { ui.frame(seconds); game.render(alpha, seconds) },
  })
  loop.start()

  return {
    game,
    ui,
    input,
    audio,
    loop,
    destroy: () => {
      loop.stop()
      ui.destroy()
      input.dispose()
      game.destroy()
      renderer.dispose()
      root.replaceChildren()
    },
  }
}
