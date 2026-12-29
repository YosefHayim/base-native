import { THEME_SCENES } from 'touchmade/theme-scenes'
import { THEME_SPREADS } from 'touchmade/theme-toggle'
import { describe, expect, test } from 'vitest'

import { type EffectMoment, readEffectMoment, readSceneMoment } from './loop'
import { readSceneStartTime, readStartTime } from './wall'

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

  test.each([
    { boxes: 'all scenes', first: 0, count: THEME_SCENES.length },
    { boxes: 'a screen of six scenes', first: 3, count: 6 },
    { boxes: 'a screen of six effects', first: THEME_SCENES.length, count: 6 },
    {
      boxes: 'a screen of later effects',
      first: THEME_SCENES.length + 3,
      count: 9,
    },
  ])(
    'at any moment a third of $boxes moves, and both themes are seen',
    function watchWall({ first, count }) {
      for (const tenth of Array(600).keys()) {
        const seen = listWallMoments(tenth * 100).slice(first, first + count)
        const moving = seen.filter(function isMoving({ progress }) {
          return progress < 1
        })
        const newThemes = new Set(
          seen.map(function readTheme({ newTheme }) {
            return newTheme
          }),
        )

        expect(moving.length, `${tenth}`).toBeGreaterThanOrEqual(count / 3)
        expect(newThemes.size, `${tenth}`).toBe(2)
      }
    },
  )
})

function listWallMoments(clockMilliseconds: number): EffectMoment[] {
  const scenes = THEME_SCENES.map(function readScene(scene, place) {
    const startTime = readSceneStartTime(place)

    return readSceneMoment({ clockMilliseconds, startTime, scene })
  })

  const effects = allPlaces.map(function readEffect(place) {
    const startTime = readStartTime(THEME_SCENES.length + place)

    return readEffectMoment(clockMilliseconds, startTime)
  })

  return [...scenes, ...effects]
}
