import { describe, expect, test } from 'vitest'

import {
  drawScene,
  RESTING_PROMISE,
  type SceneMoment,
  type SceneScreen,
  type ThemeScene,
} from './theme-scene'
import { placePiece } from './theme-scene-page-place'
import { THEME_SCENES } from './theme-scenes'

const SIZES = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]
const MOMENTS = 60

const SCREENS: SceneScreen[] = SIZES.flatMap(function putInCorners(size) {
  const { width, height } = size

  return [
    { ...size, button: { x: width - 36, y: 36 } },
    { ...size, button: { x: 36, y: 36 } },
    { ...size, button: { x: width - 36, y: height - 36 } },
    { ...size, button: { x: 36, y: height - 36 } },
    { ...size, button: { x: width / 2, y: height / 2 } },
  ]
})

const STORIES = SCREENS.flatMap(function playBothWays(screen) {
  return [
    { ...screen, isGettingDark: true },
    { ...screen, isGettingDark: false },
  ]
})

function showMoment(
  scene: ThemeScene,
  story: SceneScreen & { isGettingDark: boolean },
  time: number,
) {
  const moment: SceneMoment = {
    ...story,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time },
  }

  return drawScene(scene, moment)
}

const NO_NUMBERS = ['NaN', 'Infinity', 'undefined', 'null,null']

describe.each(THEME_SCENES)('the $name scene', function describeScene(scene) {
  test('starts with the whole old page and ends with the whole new one', function playsCompletely() {
    for (const story of STORIES) {
      const firstPicture = showMoment(scene, story, 0)
      const lastPicture = showMoment(scene, story, 1)

      expect(firstPicture.pieces, JSON.stringify(story)).toEqual([
        { page: 'old' },
      ])
      expect(lastPicture.pieces, JSON.stringify(story)).toEqual([
        { page: 'new' },
      ])
    }
  })

  test('draws a real picture in every moment, on the web and on a phone', function hasNoBrokenPicture() {
    for (const story of STORIES) {
      for (const step of Array(MOMENTS).keys()) {
        const picture = showMoment(scene, story, step / MOMENTS)

        const phonePlaces = picture.pieces.map(function placeOnPhone(piece) {
          return placePiece(piece, story)
        })
        const written = JSON.stringify([picture, phonePlaces])

        for (const broken of NO_NUMBERS) {
          expect(written.includes(broken), JSON.stringify(story)).toBe(false)
        }
      }
    }
  })

  test('never needs more copies of a page than it asks for', function countsCopies() {
    const { old: oldCopies, new: newCopies } = scene.furtherCopies ?? {
      old: 0,
      new: 0,
    }

    for (const story of STORIES) {
      for (const step of Array(MOMENTS).keys()) {
        const { pieces } = showMoment(scene, story, step / MOMENTS)

        const oldPieces = pieces.filter(function isOld({ page }) {
          return page == 'old'
        })
        const newPieces = pieces.length - oldPieces.length

        expect(oldPieces.length).toBeLessThanOrEqual(oldCopies + 1)
        expect(newPieces).toBeLessThanOrEqual(newCopies + 1)
      }
    }
  })

  test('leaves nothing behind but the button', function endsWithTheButton() {
    for (const story of STORIES) {
      const lastPicture = showMoment(scene, story, 1)

      const restingPicture = showMoment(
        scene,
        { ...story, isGettingDark: story.isGettingDark == false },
        0,
      )

      const lastPaths = listSeenPaths(lastPicture, 'on-old-page')
      const restingPaths = listSeenPaths(restingPicture, 'on-new-page')

      expect(lastPaths, JSON.stringify(story)).toEqual(restingPaths)
    }
  })
})

function listSeenPaths(
  { art }: ReturnType<typeof drawScene>,
  hiddenPlace: string,
) {
  return art
    .filter(function isSeen({ place }) {
      return place != hiddenPlace
    })
    .flatMap(function listShapes({ shapes }) {
      return shapes
    })
    .filter(function isDrawn({ opacity = 1, clip }) {
      // What is cut off at the rim of the button has gone back into it.
      return opacity > 0 && clip == null
    })
    .map(function pickPath({ path }) {
      return path
    })
}

test('every scene has a name of its own', function hasUniqueNames() {
  const names = THEME_SCENES.map(function pickName({ name }) {
    return name
  })

  expect(new Set(names).size).toBe(names.length)
})
