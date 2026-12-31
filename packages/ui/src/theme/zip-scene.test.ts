import { describe, expect, test } from 'vitest'

import type { Point } from './spread-outlines'
import {
  drawScene,
  RESTING_PROMISE,
  type SceneScreen,
} from './theme-scene/theme-scene'
import { type ClothHalf, findSeam, findZip, foldCloth } from './zip-cloth'
import { listLooseTeeth, readZipParts } from './zip-parts'
import { zipScene } from './zip-scene'

const FRAME_SECONDS = 1 / 60
const SCENE_SECONDS = 1.6

const SCREENS = [
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 844, button: { x: 350, y: 60 } },
  { width: 390, height: 844, button: { x: 200, y: 700 } },
  { width: 1440, height: 900, button: { x: 1390, y: 40 } },
  { width: 1512, height: 793, button: { x: 1090, y: 360 } },
]

const STORIES = SCREENS.flatMap(function playBothWays(screen) {
  return [
    { ...screen, isGettingDark: true },
    { ...screen, isGettingDark: false },
  ]
})

type Story = (typeof STORIES)[number]

const FRAMES = [...Array(Math.round(SCENE_SECONDS / FRAME_SECONDS)).keys()]

function showCloth(story: Story, seconds: number) {
  const seam = findSeam(story)
  const zip = findZip(seconds, seam, story)

  const halves = [
    foldCloth('left', { ...story, seam }, zip),
    foldCloth('right', { ...story, seam }, zip),
  ]

  return { seam, zip, halves }
}

function listOpenMoments(story: Story) {
  return FRAMES.map(function countSeconds(frame) {
    return frame * FRAME_SECONDS
  }).filter(function isOpen(seconds) {
    const { zip } = showCloth(story, seconds)
    const isOnPage = zip.slider.y > 0 && zip.slider.y < story.height

    return zip.opened > 0 && isOnPage
  })
}

function measureArea(corners: readonly Point[]): number {
  let area = 0
  let previous = corners.at(-1) ?? { x: 0, y: 0 }

  for (const corner of corners) {
    area += previous.x * corner.y - corner.x * previous.y
    previous = corner
  }

  return Math.abs(area) / 2
}

function measureWay(from: Point, to: Point): number {
  return Math.hypot(from.x - to.x, from.y - to.y)
}

// How far a point is from the closest place on the rim of the cloth.
function measureWayToRim(point: Point, { lapel }: ClothHalf): number {
  let shortestWay = Number.POSITIVE_INFINITY
  let previous = lapel.at(-1) ?? point

  for (const corner of lapel) {
    const length = measureWay(previous, corner)
    const along =
      ((point.x - previous.x) * (corner.x - previous.x) +
        (point.y - previous.y) * (corner.y - previous.y)) /
      Math.max(length ** 2, 0.001)
    const share = Math.min(Math.max(along, 0), 1)
    const closest = {
      x: previous.x + (corner.x - previous.x) * share,
      y: previous.y + (corner.y - previous.y) * share,
    }

    shortestWay = Math.min(shortestWay, measureWay(point, closest))
    previous = corner
  }

  return shortestWay
}

// How many of the points spread over the page lie under cloth that is folded over.
function measureLining(halves: readonly ClothHalf[], story: Story): number {
  const steps = [...Array(40).keys()]

  const pagePoints = steps.flatMap(function listColumn(column) {
    return steps.map(function placePoint(row): Point {
      return {
        x: (story.width * (column + 0.5)) / steps.length,
        y: (story.height * (row + 0.5)) / steps.length,
      }
    })
  })

  const coveredPoints = pagePoints.filter(function isCovered(point) {
    return halves.some(function covers({ lapel }) {
      return isInside(point, lapel)
    })
  })

  return coveredPoints.length
}

// Inside, all sides of the shape are seen turning the same way.
function isInside(point: Point, corners: readonly Point[]): boolean {
  let previous = corners.at(-1)
  let hasLeftTurn = false
  let hasRightTurn = false

  for (const corner of corners) {
    const start = previous ?? corner
    const turn =
      (corner.x - start.x) * (point.y - start.y) -
      (corner.y - start.y) * (point.x - start.x)

    hasLeftTurn ||= turn < 0
    hasRightTurn ||= turn > 0
    previous = corner
  }

  return hasLeftTurn != hasRightTurn
}

describe.each(STORIES)('a jacket in %o', function describePress(story) {
  const openMoments = listOpenMoments(story)

  test('splits exactly at the slider', function meetsSlider() {
    expect(openMoments.length).toBeGreaterThan(10)

    for (const seconds of openMoments) {
      const { zip, halves } = showCloth(story, seconds)

      for (const half of halves) {
        const isAtSlider = half.flat.some(function touchesSlider(corner) {
          return measureWay(corner, zip.slider) < 0.01
        })

        expect(isAtSlider, `${half.side} at ${seconds}`).toBe(true)
      }
    }
  })

  test('has as much cloth in its two halves as the page', function keepsCloth() {
    for (const seconds of openMoments) {
      const { halves } = showCloth(story, seconds)
      let cloth = 0

      for (const { flat, lapel } of halves) {
        cloth += measureArea(flat) + measureArea(lapel)
      }

      expect(cloth).toBeCloseTo(story.width * story.height, 0)
    }
  })

  test('keeps its teeth on the rim of the cloth, from the slider on', function movesTeeth() {
    for (const seconds of openMoments) {
      const { seam, zip, halves } = showCloth(story, seconds)
      const parts = readZipParts(seconds, seam, {
        ...story,
        isMirrored: false,
        promise: RESTING_PROMISE,
        action: { kind: 'resting' },
      })

      for (const half of halves) {
        const teeth = listLooseTeeth(half, { seam, zip, parts })
        const [closestTooth] = teeth.at(-1) ?? []
        const moment = `${half.side} at ${seconds}`

        for (const [root] of teeth) {
          expect(measureWayToRim(root, half), moment).toBeLessThan(
            2 * seam.size,
          )
        }

        if (closestTooth != null) {
          expect(measureWay(closestTooth, zip.slider), moment).toBeLessThan(
            26 * seam.size,
          )
        }
      }
    }
  })

  test('opens only where the slider has been', function followsSlider() {
    for (const frame of FRAMES) {
      const { zip } = showCloth(story, frame * FRAME_SECONDS)

      if (zip.pulled <= 0) {
        expect(zip.opened).toBeLessThan(3)
      }
    }
  })

  test('comes in from outside the page, never all at once', function comesInFromOutside() {
    expect(measureLining(showCloth(story, 0).halves, story)).toBe(0)
  })

  test('moves the slider without a jump', function slidesSmoothly() {
    const longestStep = Math.hypot(story.width, story.height) * 0.09
    let previous = showCloth(story, 0).zip

    for (const frame of FRAMES) {
      const { zip } = showCloth(story, frame * FRAME_SECONDS)

      expect(Math.abs(zip.pulled - previous.pulled)).toBeLessThan(longestStep)
      expect(Math.abs(zip.opened - previous.opened)).toBeLessThan(6)
      previous = zip
    }
  })
})

test.each(SCREENS)(
  'the light page is closed after one second in %o',
  function closesInTime(screen) {
    expect(findOpened(screen, 1)).toBe(0)
  },
)

function findOpened(screen: SceneScreen, seconds: number) {
  const story = { ...screen, isGettingDark: false }

  return findZip(seconds, findSeam(story), story).opened
}

test.each(SCREENS)(
  'the dark page is free after one second in %o',
  function opensInTime(screen) {
    const picture = drawScene(zipScene, {
      ...screen,
      isGettingDark: true,
      promise: RESTING_PROMISE,
      action: { kind: 'pressed', time: 1 / SCENE_SECONDS },
    })

    let lightArea = 0

    for (const { page, cut } of picture.pieces) {
      if (page == 'old' && cut != null) {
        lightArea += measureArea(cut.outline)
      }
    }

    expect(lightArea).toBeLessThan(screen.width * screen.height * 0.12)
  },
)
