import { describe, expect, it } from 'vitest'
import { Game } from '../src/game/game'

function gameAtStreak(streak: number, balance = 100_000, bet = 1_000): Game {
  const game = Object.create(Game.prototype) as Game
  game.mode = 'playing'
  game.run = { balance, bet, streak, target: -1, lastSuccess: streak > 0 }
  return game
}

describe('StreetPenalty cash-out sequence', () => {
  it('uses x2 for the first successful shot and x4 for the second', () => {
    expect(gameAtStreak(1).getMultiplier()).toBe(2)
    expect(gameAtStreak(2).getMultiplier()).toBe(4)
  })

  it('credits the current multiplier once and waits for the collect animation to finish', () => {
    const game = gameAtStreak(1, 99_000, 1_000)

    expect(game.collect()).toBe(2_000)
    expect(game.run.balance).toBe(101_000)
    expect(game.run.streak).toBe(0)
    expect(game.mode).toBe('collecting')
    expect(game.collect()).toBe(0)

    game.finishCollection()
    expect(game.mode).toBe('playing')
  })
})
