import { describe, expect, test } from 'vitest'

import { foldPaper, layPageFlat, type PaperLayer } from './page-folding'
import { paperBirdScene } from './paper-bird-scene'
import type { Point } from './spread-outlines'
import {
  drawScene,
  type PageTile,
  RESTING_PROMISE,
  type SceneScreen,
} from './theme-scene/theme-scene'
import { listTileCorners, movePoint } from './tile-moves'

const SCREENS: SceneScreen[] = [
  { width: 390, height: 844, button: { x: 350, y: 60 } },
  { width: 390, height: 844, button: { x: 40, y: 800 } },
  { width: 1440, height: 900, button: { x: 1390, y: 40 } },
]

const FRAMES = [...Array(Math.round(paperBirdScene.secondsToDark * 60)).keys()]

function showTiles(screen: SceneScreen, frame: number): PageTile[] {
  const picture = drawScene(paperBirdScene, {
    ...screen,
    hasPagePixels: true,
    isGettingDark: true,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time: frame / FRAMES.length },
  })

  return picture.tiles ?? []
}

function listPlaces(tiles: readonly PageTile[]): Point[] {
  return tiles.flatMap(function placeCorners(tile) {
    return listTileCorners(tile).map(function placeCorner(corner) {
      return movePoint(tile.move, corner)
    })
  })
}

function measureArea(corners: readonly Point[]): number {
  let doubleArea = 0

  for (const [order, corner] of corners.entries()) {
    const next = corners[(order + 1) % corners.length] ?? corner

    doubleArea += corner.x * next.y - next.x * corner.y
  }

  return Math.abs(doubleArea) / 2
}

function measurePaper(layers: readonly PaperLayer[]): number {
  let area = 0

  for (const { outline } of layers) {
    area += measureArea(outline)
  }

  return area
}

describe.each(SCREENS)(
  'a page that folds in %o',
  function describeFolding(screen) {
    test('a fold never loses or adds paper', function keepsPaper() {
      const wholePage = layPageFlat(screen)
      const middle = { x: screen.width / 2, y: screen.height / 2 }

      for (const share of [0.2, 0.7, 1]) {
        const once = foldPaper(wholePage, {
          through: middle,
          arrow: { x: Math.SQRT1_2, y: Math.SQRT1_2 },
          share,
        })
        const twice = foldPaper(once, {
          through: middle,
          arrow: { x: -1, y: 0 },
          share,
        })

        expect(twice.length).toBeGreaterThan(2)
        expect(measurePaper(twice)).toBeCloseTo(screen.width * screen.height, 3)
      }
    })

    test('a page folded in half shows its back on half of its place', function showsBack() {
      const [front, back] = foldPaper(layPageFlat(screen), {
        through: { x: screen.width / 2, y: 0 },
        arrow: { x: 1, y: 0 },
        share: 1,
      })

      if (front == null || back == null) {
        throw new Error('A page folded in half has two layers')
      }

      const farCorner = movePoint(back.move, { x: screen.width, y: 0 })

      expect(front.isBackSeen).toBe(false)
      expect(back.isBackSeen).toBe(true)
      expect(farCorner.x).toBeCloseTo(0, 6)
    })

    test('the paper never jumps while it turns from a folded page into a bird', function staysTogether() {
      let lastPlaces: Point[] = []

      for (const frame of FRAMES) {
        const places = listPlaces(showTiles(screen, frame))

        if (places.length > 0 && lastPlaces.length > 0) {
          const step = Math.abs(findLeftEdge(places) - findLeftEdge(lastPlaces))

          expect(step, `frame ${frame}`).toBeLessThan(screen.width * 0.11)
        }

        lastPlaces = places
      }
    })

    test('the bird has left the screen before the scene ends, away from the button', function fliesAway() {
      const lastPlaces = listPlaces(showTiles(screen, FRAMES.length - 1))
      const isButtonAtRight = screen.button.x > screen.width / 2

      expect(lastPlaces.length).toBeGreaterThan(0)

      for (const { x } of lastPlaces) {
        if (isButtonAtRight) {
          expect(x).toBeLessThan(screen.width / 2)
        } else {
          expect(x).toBeGreaterThan(screen.width / 2)
        }
      }

      const isStillSeen = lastPlaces.every(function isOnScreen({ x, y }) {
        return x > 0 && x < screen.width && y > 0
      })

      expect(isStillSeen).toBe(false)
    })
  },
)

function findLeftEdge(places: readonly Point[]): number {
  const lefts = places.map(function readLeft({ x }) {
    return x
  })

  return Math.min(...lefts)
}
