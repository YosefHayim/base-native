import { THEME_SPREADS } from 'base-native/theme-toggle'
import { describe, expect, test } from 'vitest'

import {
  MOVE_MILLISECONDS,
  NEIGHBOR_DELAY_MILLISECONDS,
  REST_MILLISECONDS,
  readEffectMoment,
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

  test('starts each box a little after the one before it', function compareNeighbors() {
    const secondBoxBeforeItsTurn = readEffectMoment(
      NEIGHBOR_DELAY_MILLISECONDS - 1,
      1,
    )

    const secondBoxOnItsTurn = readEffectMoment(NEIGHBOR_DELAY_MILLISECONDS, 1)

    expect(secondBoxBeforeItsTurn).toEqual({ newTheme: 'light', progress: 1 })
    expect(secondBoxOnItsTurn).toEqual({ newTheme: 'dark', progress: 0 })
  })

  test('no box waits longer than one round for its first movement', function checkLastBox() {
    const lastPlace = THEME_SPREADS.length - 1
    const afterOneRound = CHANGE_MILLISECONDS * 2
    const starts = [...Array(afterOneRound).keys()].filter(
      function isMovingToDark(clockMilliseconds) {
        const moment = readEffectMoment(clockMilliseconds, lastPlace)

        return moment.newTheme == 'dark'
      },
    )

    expect(starts.length).toBeGreaterThan(0)
  })

  test('four boxes beside each other never change more than three times a second', function countChanges() {
    const placesInOneCorner = [0, 1, 3, 4]
    const secondsWatched = 36

    const changes = placesInOneCorner.flatMap(function listChanges(place) {
      return [...Array(secondsWatched * 1000).keys()].filter(
        function startsNow(clockMilliseconds) {
          const before = readEffectMoment(clockMilliseconds, place)
          const now = readEffectMoment(clockMilliseconds + 1, place)

          return before.newTheme != now.newTheme
        },
      )
    })

    const mostInOneSecond = Math.max(
      ...changes.map(function countNextSecond(change) {
        return changes.filter(function isInSameSecond(otherChange) {
          return otherChange >= change && otherChange < change + 1000
        }).length
      }),
    )

    expect(mostInOneSecond).toBeLessThanOrEqual(3)
  })
})
