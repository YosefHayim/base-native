import { describe, expect, test } from 'vitest'

import {
  DUST_SECONDS,
  findHoleRadius,
  listFlyingNeedles,
  type Needle,
} from './iron-dust'
import { magnetScene } from './magnet-scene'
import type { Point } from './spread-outlines'
import {
  drawScene,
  type PagePiece,
  RESTING_PROMISE,
  type SceneScreen,
} from './theme-scene/theme-scene'

const SCREENS: SceneScreen[] = [
  { width: 390, height: 844, button: { x: 350, y: 60 } },
  { width: 390, height: 844, button: { x: 40, y: 800 } },
  { width: 1440, height: 900, button: { x: 1390, y: 40 } },
]

const FRAMES = [...Array(Math.round(DUST_SECONDS * 60)).keys()]

function measureWay(from: Point, to: Point): number {
  return Math.hypot(from.x - to.x, from.y - to.y)
}

function showPieces(screen: SceneScreen, isGettingDark: boolean, time: number) {
  const picture = drawScene(magnetScene, {
    ...screen,
    isGettingDark,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time },
  })

  return picture.pieces
}

// The radius of the hole through which the light page is seen, or 0.
function measureLight(pieces: PagePiece[]): number {
  const hole = pieces.at(-1)?.cut?.phoneCut

  if (hole?.kind == 'oval') {
    return hole.radiusAlong
  }

  return 0
}

describe.each(SCREENS)('iron dust in %o', function describeDust(screen) {
  test('the magnet pulls every needle nearer, in every moment', function pullsNearer() {
    const lastWays = new Map<Needle['order'], number>()

    for (const frame of FRAMES) {
      for (const { order, tip } of listFlyingNeedles(frame / 60, screen)) {
        const way = measureWay(tip, screen.button)
        const lastWay = lastWays.get(order) ?? Number.POSITIVE_INFINITY

        expect(way).toBeLessThanOrEqual(lastWay)
        lastWays.set(order, way)
      }
    }

    expect(lastWays.size).toBeGreaterThan(100)
  })

  test('the dust closes in from all sides until nothing of the light page is left', function closesIn() {
    let lastRadius = Number.POSITIVE_INFINITY

    for (const frame of FRAMES) {
      const radius = findHoleRadius(frame / 60, screen)

      expect(radius).toBeLessThanOrEqual(lastRadius)
      lastRadius = radius
    }

    expect(lastRadius).toBe(0)
  })

  test('for the light theme the same dust is pushed away again', function runsBackwards() {
    for (const frame of FRAMES) {
      const time = frame / FRAMES.length
      const pulled = showPieces(screen, true, 1 - time)
      const pushed = showPieces(screen, false, time)

      expect(measureLight(pushed)).toBeCloseTo(measureLight(pulled), 6)
    }
  })
})
