import { describe, expect, test } from 'vitest'

import { MOVE_MILLISECONDS, REST_MILLISECONDS, readEffectMoment } from './loop'

const CHANGE_MILLISECONDS = MOVE_MILLISECONDS + REST_MILLISECONDS

describe('the loop of every theme effect', function describeLoop() {
  test('goes from light to dark, rests, goes back and rests', function followOneRound() {
    const halfOfMove = MOVE_MILLISECONDS / 2

    const round = [
      readEffectMoment(0, 0),
      readEffectMoment(halfOfMove, 0),
      readEffectMoment(MOVE_MILLISECONDS, 0),
      readEffectMoment(CHANGE_MILLISECONDS - 1, 0),
      readEffectMoment(CHANGE_MILLISECONDS + halfOfMove, 0),
      readEffectMoment(CHANGE_MILLISECONDS * 2 - 1, 0),
      readEffectMoment(CHANGE_MILLISECONDS * 2 + halfOfMove, 0),
    ]

    expect(round).toEqual([
      { newTheme: 'dark', progress: 0 },
      { newTheme: 'dark', progress: 0.5 },
      { newTheme: 'dark', progress: 1 },
      { newTheme: 'dark', progress: 1 },
      { newTheme: 'light', progress: 0.5 },
      { newTheme: 'light', progress: 1 },
      { newTheme: 'dark', progress: 0.5 },
    ])
  })

  test('rests about a second, so the eye can compare', function measureRest() {
    expect(REST_MILLISECONDS).toBeGreaterThanOrEqual(900)
    expect(REST_MILLISECONDS).toBeLessThanOrEqual(1500)
  })

  test('a box is light until its turn', function waitForTurn() {
    const startTime = 300

    expect(readEffectMoment(299, startTime)).toEqual({
      newTheme: 'light',
      progress: 1,
    })

    expect(readEffectMoment(300, startTime)).toEqual({
      newTheme: 'dark',
      progress: 0,
    })
  })
})
