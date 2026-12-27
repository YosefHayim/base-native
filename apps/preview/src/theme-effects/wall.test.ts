import { THEME_SPREADS } from 'base-native/theme-toggle'
import { describe, expect, test } from 'vitest'

import { readEffectMoment } from './loop'
import { countColumns, readStartTime } from './wall'

const WATCHED_MILLISECONDS = 12000

// From the narrowest phone to the widest window.
const WALL_WIDTHS = [240, 310, 479, 480, 648, 718]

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
  test('shows two boxes a row on a phone and three on a wide window', function checkColumns() {
    expect(WALL_WIDTHS.map(countColumns)).toEqual([2, 2, 2, 3, 3, 3])
  })

  test.each(WALL_WIDTHS)(
    'in a wall of %i, no block of two by two changes more than three times in a second',
    function checkAllBlocks(wallWidth) {
      const columns = countColumns(wallWidth)

      const firstPlaces = allPlaces.filter(function hasWholeBlock(place) {
        const isLastInRow = place % columns == columns - 1

        return isLastInRow == false && place + columns + 1 < allPlaces.length
      })

      const mostChanges = firstPlaces.map(function watchBlock(place) {
        const block = [place, place + 1, place + columns, place + columns + 1]

        const changes = block.flatMap(function listChangesOfBox(boxPlace) {
          return listChanges(readStartTime({ place: boxPlace, columns }))
        })

        return countMostInOneSecond(changes)
      })

      expect(Math.max(...mostChanges)).toBeLessThanOrEqual(3)
    },
  )

  test('no box waits longer than four seconds for its first movement', function checkWaits() {
    const startTimes = [2, 3].flatMap(function listStartTimes(columns) {
      return allPlaces.map(function readStart(place) {
        return readStartTime({ place, columns })
      })
    })

    expect(Math.max(...startTimes)).toBeLessThan(4000)
  })
})
