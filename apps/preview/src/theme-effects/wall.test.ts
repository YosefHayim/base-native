import { THEME_SPREADS } from 'base-native/theme-toggle'
import { describe, expect, test } from 'vitest'

import { readEffectMoment } from './loop'
import { readStartTime } from './wall'

const WATCHED_MILLISECONDS = 12000

const allPlaces = [...THEME_SPREADS.keys()]

function listChanges(startTime: number): number[] {
  return [...Array(WATCHED_MILLISECONDS).keys()].filter(
    function startsNow(clockMilliseconds) {
      const before = readEffectMoment(clockMilliseconds, startTime)
      const now = readEffectMoment(clockMilliseconds + 1, startTime)

      return before.newTheme != now.newTheme
    },
  )
}

function countMostInOneSecond(changes: number[]): number {
  const counts = changes.map(function countNextSecond(change) {
    return changes.filter(function isInSameSecond(otherChange) {
      return otherChange >= change && otherChange <= change + 1000
    }).length
  })

  return Math.max(...counts)
}

describe('the wall of theme effects', function describeWall() {
  test.each([2, 3])(
    'with %i boxes a row, no block of two by two changes more than three times in a second',
    function checkAllBlocks(columns) {
      const firstPlaces = allPlaces.filter(function hasWholeBlock(place) {
        const isLastInRow = place % columns == columns - 1

        return isLastInRow == false && place + columns + 1 < allPlaces.length
      })

      const mostChanges = firstPlaces.map(function watchBlock(place) {
        const block = [place, place + 1, place + columns, place + columns + 1]

        const changes = block.flatMap(function listChangesOfBox(boxPlace) {
          return listChanges(readStartTime(boxPlace))
        })

        return countMostInOneSecond(changes)
      })

      expect(Math.max(...mostChanges)).toBeLessThanOrEqual(3)
    },
  )

  test('no box waits longer than four seconds for its first movement', function checkWaits() {
    expect(Math.max(...allPlaces.map(readStartTime))).toBeLessThan(4000)
  })
})
