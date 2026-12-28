import { describe, expect, test } from 'vitest'

import { SCENE_BUTTON_RADIUS } from './scene-button'
import { drawOval } from './scene-motion'
import {
  drawScene,
  RESTING_PROMISE,
  type SceneMoment,
  type SceneScreen,
  type SceneShape,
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

// In these three the sign makes room for a part of the story: the slot of the
// letter, the hole of the ball and the slider of the zip. Their own tests say when.
const SCENES_WITH_A_STORY_IN_THE_BUTTON = ['letter', 'ball', 'zip']

const SCENES_WITH_A_SIGN_ALL_ALONG = THEME_SCENES.filter(function keepsItsSign({
  name,
}) {
  return SCENES_WITH_A_STORY_IN_THE_BUTTON.includes(name) == false
})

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

test.each(SCENES_WITH_A_SIGN_ALL_ALONG)(
  'the button of the $name scene is never empty',
  function showsSignAllAlong(scene) {
    for (const story of STORIES_ON_A_PHONE) {
      for (const step of Array(MOMENTS * 2).keys()) {
        const time = step / (MOMENTS * 2)
        const { art } = showMoment(scene, story, time)

        for (const { shapes } of art) {
          expect(
            hasEmptyButton(shapes),
            `${time} ${JSON.stringify(story)}`,
          ).toBe(false)
        }
      }
    }
  },
)

const STORIES_ON_A_PHONE = STORIES.filter(function isPhone({ width }) {
  return width == 390
})

const BUTTON_FACE = drawOval(
  { x: 0, y: 0 },
  SCENE_BUTTON_RADIUS,
  SCENE_BUTTON_RADIUS,
)

// The sign is always drawn right after the face of its button.
function hasEmptyButton(shapes: SceneShape[]): boolean {
  const facePlace = shapes.findIndex(function isFace({ path }) {
    return path == BUTTON_FACE
  })

  if (facePlace == -1) {
    return false
  }

  const buttonPlace = shapes[facePlace]?.transform ?? ''
  const { stroke, transform = '' } = shapes[facePlace + 1] ?? {}
  const isSignOfButton = stroke == 'ink' && transform.startsWith(buttonPlace)

  if (isSignOfButton == false) {
    return true
  }

  const writtenScale = transform.split('scale(').at(-1) ?? ''
  const signScale = Math.abs(Number.parseFloat(writtenScale))

  return signScale < 0.7
}

test('every scene has a name of its own', function hasUniqueNames() {
  const names = THEME_SCENES.map(function pickName({ name }) {
    return name
  })

  expect(new Set(names).size).toBe(names.length)
})
