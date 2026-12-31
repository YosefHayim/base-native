import { describe, expect, test, vi } from 'vitest'

import { SCENE_BUTTON_RADIUS } from './scene-button'
import { drawOval } from './scene-motion'
import { placePiece } from './theme-scene/page-places'
import {
  drawScene,
  RESTING_PROMISE,
  type SceneMoment,
  type SceneScreen,
  type SceneShape,
  type ThemeScene,
} from './theme-scene/theme-scene'
import { THEME_SCENES } from './theme-scenes'
import { THEME_SPREADS } from './theme-spreads'

// Each test draws every scene moment by moment, and GitHub's computers are slow.
vi.setConfig({ testTimeout: 60_000 })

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

// These have another button: the pouch of the skeleton, the slot of the letter,
// the hole of the ball, the slider of the zip and the pixels of the pixels.
const SCENES_WITH_ANOTHER_BUTTON = [
  'skeleton',
  'letter',
  'ball',
  'zip',
  'pixels',
]

const SCENES_WITH_A_SIGN_ALL_ALONG = THEME_SCENES.filter(function keepsItsSign({
  name,
}) {
  return SCENES_WITH_ANOTHER_BUTTON.includes(name) == false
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
    for (const story of STORIES_ON_PHONE_AND_LAPTOP) {
      for (const step of Array(MOMENTS).keys()) {
        const time = step / MOMENTS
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

// The billboard's button is painted on a post, which is seen from its edge for a
// moment while it turns.
const SCENES_WITH_A_LOOSE_BUTTON = SCENES_WITH_A_SIGN_ALL_ALONG.filter(
  function isNotOnPost({ name }) {
    return name != 'sign'
  },
)

test.each(SCENES_WITH_A_LOOSE_BUTTON)(
  'the button of the $name scene is there all along',
  function showsButtonAllAlong(scene) {
    for (const story of STORIES_ON_PHONE_AND_LAPTOP) {
      for (const step of Array(MOMENTS).keys()) {
        const time = step / MOMENTS
        const { art } = showMoment(scene, story, time)

        const hasButton = art.some(function showsButton({ shapes }) {
          return shapes.some(function isSeenFace({ path, opacity = 1 }) {
            return path == BUTTON_FACE && opacity > 0
          })
        })

        expect(hasButton, `${time} ${JSON.stringify(story)}`).toBe(true)
      }
    }
  },
)

const STORIES_ON_PHONE_AND_LAPTOP = STORIES.filter(function isLarge({ width }) {
  return width >= 390
})

// The faint sign that waits for the cat's real one can just be seen.
const FAINTEST_SIGN = 0.3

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

  const face = shapes[facePlace]
  const faceOpacity = face?.opacity ?? 1

  if (faceOpacity == 0) {
    return false
  }

  const buttonPlace = face?.transform ?? ''
  const { stroke, transform = '', opacity = 1 } = shapes[facePlace + 1] ?? {}
  const isSignOfButton = stroke == 'ink' && transform.startsWith(buttonPlace)

  if (isSignOfButton == false) {
    return true
  }

  const writtenScale = transform.split('scale(').at(-1) ?? ''
  const signScale = Math.abs(Number.parseFloat(writtenScale))

  // A button that fades in brings its sign along, equally strong.
  const signStrength = opacity / faceOpacity

  return signScale < 0.7 || signStrength < FAINTEST_SIGN
}

test('no scene shares its name with another scene or a simple effect', function hasUniqueNames() {
  const sceneNames = THEME_SCENES.map(function pickName({ name }) {
    return name
  })
  const names = [...sceneNames, ...THEME_SPREADS]

  expect(new Set(names).size).toBe(names.length)
})
