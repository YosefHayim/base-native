import { describe, expect, test } from 'vitest'

import {
  calmDown,
  type LeftOutMovement,
  MOVE_MILLISECONDS,
  REST_MILLISECONDS,
  readEffectMoment,
  readSceneMoment,
  SCENE_ROUND_MILLISECONDS,
} from './loop'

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

  test('a scene takes its own time each way, and rests after it', function followScene() {
    const scene = { secondsToDark: 1, secondsToLight: 2 }
    const lightAgainAt = SCENE_ROUND_MILLISECONDS / 2

    const round = [
      0,
      500,
      1100,
      lightAgainAt + 500,
      lightAgainAt + 2100,
      SCENE_ROUND_MILLISECONDS,
    ].map(function readMoment(clockMilliseconds) {
      return readSceneMoment({ clockMilliseconds, startTime: 0, scene })
    })

    expect(round).toEqual([
      { newTheme: 'dark', progress: 0 },
      { newTheme: 'dark', progress: 0.5 },
      { newTheme: 'dark', progress: 1 },
      { newTheme: 'light', progress: 0.25 },
      { newTheme: 'light', progress: 1 },
      { newTheme: 'dark', progress: 0 },
    ])
  })

  test('a box that left out a movement moves again with its next one', function moveAgain() {
    const leftOut: LeftOutMovement = { newTheme: null }

    calmDown({ newTheme: 'dark', progress: 0.2 }, leftOut, true)

    const shown = [
      calmDown({ newTheme: 'dark', progress: 0.7 }, leftOut, false),
      calmDown({ newTheme: 'dark', progress: 1 }, leftOut, false),
      calmDown({ newTheme: 'light', progress: 0.1 }, leftOut, false),
      calmDown({ newTheme: 'dark', progress: 0.1 }, leftOut, false),
    ]

    expect(shown).toEqual([
      { newTheme: 'dark', progress: 1 },
      { newTheme: 'dark', progress: 1 },
      { newTheme: 'light', progress: 0.1 },
      { newTheme: 'dark', progress: 0.1 },
    ])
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
