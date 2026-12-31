import { expect, test } from 'vitest'
import { placeKid } from './kid-stance'
import { ninjaScene } from './ninja-scene'
import {
  growClouds,
  NIGHT_SECONDS,
  placeRunningNinja,
  SMOKE_SPREADS,
} from './ninja-to-dark'
import {
  DAY_SECONDS,
  findHeldPlace,
  placeCaughtNinja,
  pullNightTogether,
} from './ninja-to-light'
import { SCENE_BUTTON_RADIUS } from './scene-button'
import { drawOval } from './scene-motion'
import { findStickJoints } from './stick-figure'
import {
  type PlacedSceneMoment,
  RESTING_PROMISE,
} from './theme-scene/theme-scene'

const SCREENS = [
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 844, button: { x: 354, y: 700 } },
  { width: 1440, height: 900, button: { x: 1404, y: 36 } },
]
const PICTURES_PER_SECOND = 60

const BUTTON_FACE = drawOval(
  { x: 0, y: 0 },
  SCENE_BUTTON_RADIUS,
  SCENE_BUTTON_RADIUS,
)

function listMoments(length: number): number[] {
  return [...Array(Math.floor(length * PICTURES_PER_SECOND)).keys()].map(
    function toSeconds(picture) {
      return picture / PICTURES_PER_SECOND
    },
  )
}

function describeMoment(
  screen: (typeof SCREENS)[number],
  isGettingDark: boolean,
  time: number,
): PlacedSceneMoment {
  return {
    ...screen,
    isGettingDark,
    isMirrored: false,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time },
  }
}

test('he runs with his feet on the nearer edge of the screen', function runsOnEdge() {
  for (const screen of SCREENS) {
    const isOnUpperEdge = screen.button.y < screen.height / 2

    for (const seconds of [0.3, 0.45, 0.6, 0.75, 0.9]) {
      const ninja = placeRunningNinja(seconds, screen)

      if (ninja == null) {
        throw new Error('He should be running now')
      }

      const { leftFoot, rightFoot } = ninja.stance
      const lowestFoot = Math.max(leftFoot.y, rightFoot.y) * ninja.scale
      let foot = ninja.pelvis.y + lowestFoot
      let edge = screen.height

      if (isOnUpperEdge) {
        foot = ninja.pelvis.y - lowestFoot
        edge = 0
      }

      expect(ninja.rolled).toBe(180 * Number(isOnUpperEdge))
      expect(Math.abs(foot - edge)).toBeLessThan(2 * ninja.scale)
    }
  }
})

test('the page only changes after he is gone', function changesUnseen() {
  for (const screen of SCREENS) {
    for (const seconds of listMoments(NIGHT_SECONDS)) {
      if (placeRunningNinja(seconds, screen) != null) {
        const moment = describeMoment(screen, true, seconds / NIGHT_SECONDS)

        expect(ninjaScene.draw(moment).pieces).toEqual([{ page: 'old' }])
      }
    }
  }
})

test('the smoke only grows, and reaches every corner', function growsSmoke() {
  for (const screen of SCREENS) {
    let radiusBefore = 0

    for (const seconds of listMoments(SMOKE_SPREADS.end)) {
      const [firstCloud] = growClouds(seconds, screen)
      const radius = firstCloud?.radius ?? 0

      expect(radius).toBeGreaterThanOrEqual(radiusBefore)
      radiusBefore = radius
    }

    const lastClouds = growClouds(SMOKE_SPREADS.end, screen)

    for (const x of [0, screen.width]) {
      for (const y of [0, screen.height]) {
        const isCovered = lastClouds.some(function coversCorner(cloud) {
          return Math.hypot(cloud.x - x, cloud.y - y) < cloud.radius
        })

        expect(isCovered).toBe(true)
      }
    }
  }
})

test('the whole night ends up in his hands', function gathersNight() {
  for (const screen of SCREENS) {
    const held = findHeldPlace(screen)
    const ninja = placeCaughtNinja(1.2, screen)

    for (const point of pullNightTogether(1.2, screen)) {
      expect(Math.hypot(point.x - held.x, point.y - held.y)).toBeLessThan(0.01)
    }

    if (ninja == null) {
      throw new Error('He should hold the night now')
    }

    const kid = placeKid(ninja.stance, ninja)
    const { leftArm, rightArm } = findStickJoints(kid)
    const reach = 13 * ninja.scale

    for (const { end } of [leftArm, rightArm]) {
      expect(Math.hypot(end.x - held.x, end.y - held.y)).toBeLessThan(reach)
    }
  }
})

// He stands in the middle too, so the whole cloth ends close to this button.
const BUTTON_IN_THE_MIDDLE = {
  width: 390,
  height: 844,
  button: { x: 195, y: 422 },
}

test('the sign on the button changes once, and never back', function changesOnce() {
  for (const screen of [...SCREENS, BUTTON_IN_THE_MIDDLE]) {
    for (const [isGettingDark, length] of [
      [true, NIGHT_SECONDS],
      [false, DAY_SECONDS],
    ] as const) {
      const signs = listMoments(length).map(function readSign(seconds) {
        const moment = describeMoment(screen, isGettingDark, seconds / length)
        const shapes = ninjaScene
          .draw(moment)
          .art.flatMap(function listShapes(art) {
            return art.shapes
          })
        const facePlace = shapes.findIndex(function isFace({ path }) {
          return path == BUTTON_FACE
        })

        return shapes[facePlace + 1]?.path
      })

      const changes = signs.filter(function isNew(sign, order) {
        return order > 0 && sign != signs[order - 1]
      })

      expect(changes.length).toBe(1)
    }
  }
})

test('the hood on the button always has its slit', function hasSlit() {
  for (const screen of SCREENS) {
    for (const [isGettingDark, length] of [
      [true, NIGHT_SECONDS],
      [false, DAY_SECONDS],
    ] as const) {
      for (const seconds of listMoments(length)) {
        const moment = describeMoment(screen, isGettingDark, seconds / length)
        const hood = ninjaScene
          .draw(moment)
          .art.flatMap(function listShapes({ shapes }) {
            return shapes
          })
          .filter(function isCutToHood({ clip }) {
            return clip != null
          })

        if (hood.length > 0) {
          const slit = hood.at(-1)

          expect(hood.length).toBe(3)
          expect(slit?.fill).toBe('page')
          expect(slit?.opacity).toBe(1)
        }
      }
    }
  }
})
