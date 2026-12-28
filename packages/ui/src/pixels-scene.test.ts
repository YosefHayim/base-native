import { describe, expect, test } from 'vitest'

import { findLoosePixels } from './pixels-button'
import { pixelsScene } from './pixels-scene'
import {
  findPageEdge,
  listMovingBlocks,
  listPixelSizes,
  WAVE_ENDS,
} from './pixels-wave'
import { SCENE_BUTTON_RADIUS } from './scene-button'
import {
  drawScene,
  type PageSquare,
  RESTING_PROMISE,
  type SceneScreen,
} from './theme-scene'

const FRAME_SECONDS = 1 / 60
const SCENE_SECONDS = pixelsScene.secondsToDark

const SCREENS: SceneScreen[] = [
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 844, button: { x: 350, y: 60 } },
  { width: 390, height: 844, button: { x: 40, y: 800 } },
  { width: 1440, height: 900, button: { x: 1390, y: 40 } },
  { width: 1437, height: 901, button: { x: 60, y: 450 } },
]

const FRAMES = [...Array(Math.round(SCENE_SECONDS / FRAME_SECONDS)).keys()]
const DIRECTIONS = [...Array(24).keys()]

function showFrame(screen: SceneScreen, frame: number, hasPagePixels: boolean) {
  return drawScene(pixelsScene, {
    ...screen,
    hasPagePixels,
    isGettingDark: true,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time: (frame * FRAME_SECONDS) / SCENE_SECONDS },
  })
}

// Places on the edge between the two pages that are on the screen.
function listEdgePlaces(screen: SceneScreen, frame: number) {
  const edge = findPageEdge(frame * FRAME_SECONDS, screen)

  if (edge == 0 || edge == Number.POSITIVE_INFINITY) {
    return []
  }

  const places = DIRECTIONS.map(function placeOnEdge(direction) {
    const angle = (direction / DIRECTIONS.length) * Math.PI * 2

    return {
      x: screen.button.x + Math.cos(angle) * edge,
      y: screen.button.y + Math.sin(angle) * edge,
    }
  })

  return places.filter(function isOnScreen({ x, y }) {
    return x > 0 && x < screen.width && y > 0 && y < screen.height
  })
}

function listSquares(screen: SceneScreen, frame: number): PageSquare[] {
  return showFrame(screen, frame, true).squares ?? []
}

describe.each(SCREENS)(
  'a page in pixels in %o',
  function describePress(screen) {
    test('hides the edge between the two pages under its squares', function hidesEdge() {
      let checkedPlaces = 0

      for (const frame of FRAMES) {
        const wholeSquares = listSquares(screen, frame).filter(
          function fillsItsPlace({ grown }) {
            return grown == 1
          },
        )

        for (const { x, y } of listEdgePlaces(screen, frame)) {
          const isHidden = wholeSquares.some(function covers(square) {
            const isAcross = x >= square.left && x <= square.left + square.size
            const isDown = y >= square.top && y <= square.top + square.size

            return isAcross && isDown
          })

          expect(isHidden, `${x} ${y} in frame ${frame}`).toBe(true)
          checkedPlaces += 1
        }
      }

      expect(checkedPlaces).toBeGreaterThan(100)
    })

    test('shows each square with the pixels of its own place', function keepsPlace() {
      for (const frame of FRAMES) {
        for (const { left, top, size, pixelSize } of listSquares(
          screen,
          frame,
        )) {
          expect(left % size).toBe(0)
          expect(top % size).toBe(0)
          expect(size % pixelSize).toBe(0)
        }
      }
    })

    test('gets coarser in the old theme and finer again in the new one', function changesPixels() {
      const [firstSquare] = listSquares(screen, 20)
      const oldSizes: number[] = []
      const newSizes: number[] = []

      for (const frame of FRAMES) {
        for (const square of listSquares(screen, frame)) {
          const isSamePlace =
            square.left == firstSquare?.left && square.top == firstSquare.top

          if (isSamePlace && square.page == 'old') {
            oldSizes.push(square.pixelSize)
          }

          if (isSamePlace && square.page == 'new') {
            newSizes.push(square.pixelSize)
          }
        }
      }

      const finestFirst = listPixelSizes(screen.width)

      expect([...new Set(oldSizes)]).toEqual(finestFirst)
      expect([...new Set(newSizes)]).toEqual(finestFirst.toReversed())
    })

    test('never has two drawings that a phone takes for the same one', function namesDrawings() {
      for (const frame of FRAMES) {
        const { art } = showFrame(screen, frame, false)

        const names = art.map(function writeName({ place, theme, name }) {
          return `${place}-${theme}-${name}`
        })

        expect(new Set(names).size, names.join(' ')).toBe(names.length)
      }
    })

    test('is sharp everywhere before the scene ends', function endsSharp() {
      const lastBlocks = listMovingBlocks(WAVE_ENDS, {
        ...screen,
        isMirrored: false,
      })

      expect(WAVE_ENDS).toBeLessThan(SCENE_SECONDS)
      expect(lastBlocks).toEqual([])
    })

    test('covers the change with plain squares where no page can be read', function playsOnPhone() {
      const story = { ...screen, isMirrored: false }

      for (const frame of FRAMES) {
        const picture = showFrame(screen, frame, false)
        const blocks = listMovingBlocks(frame * FRAME_SECONDS, story)

        const coveredBlocks = blocks.filter(function isChanging({ share }) {
          return share > 0.31 && share < 0.69
        })

        // The first drawing holds the squares of the new page.
        const newShapes = picture.art[0]?.shapes ?? []
        const newSquares = newShapes.flatMap(function countSquares({ path }) {
          return path.split('M').slice(1)
        })

        expect(picture.squares).toBeUndefined()
        expect(newSquares.length).toBeGreaterThanOrEqual(
          coveredBlocks.length * 4,
        )
      }
    })
  },
)

describe.each(SCREENS)(
  'a page in pixels in %o',
  function describePress(screen) {
    test('hides the edge between the two pages under its squares', function hidesEdge() {
      let checkedPlaces = 0

      for (const frame of FRAMES) {
        const wholeSquares = listSquares(screen, frame).filter(
          function fillsItsPlace({ grown }) {
            return grown == 1
          },
        )

        for (const { x, y } of listEdgePlaces(screen, frame)) {
          const isHidden = wholeSquares.some(function covers(square) {
            const isAcross = x >= square.left && x <= square.left + square.size
            const isDown = y >= square.top && y <= square.top + square.size

            return isAcross && isDown
          })

          expect(isHidden, `${x} ${y} in frame ${frame}`).toBe(true)
          checkedPlaces += 1
        }
      }

      expect(checkedPlaces).toBeGreaterThan(100)
    })

    test('shows each square with the pixels of its own place', function keepsPlace() {
      for (const frame of FRAMES) {
        for (const { left, top, size, pixelSize } of listSquares(
          screen,
          frame,
        )) {
          expect(left % size).toBe(0)
          expect(top % size).toBe(0)
          expect(size % pixelSize).toBe(0)
        }
      }
    })

    test('gets coarser in the old theme and finer again in the new one', function changesPixels() {
      const [firstSquare] = listSquares(screen, 20)
      const oldSizes: number[] = []
      const newSizes: number[] = []

      for (const frame of FRAMES) {
        for (const square of listSquares(screen, frame)) {
          const isSamePlace =
            square.left == firstSquare?.left && square.top == firstSquare.top

          if (isSamePlace && square.page == 'old') {
            oldSizes.push(square.pixelSize)
          }

          if (isSamePlace && square.page == 'new') {
            newSizes.push(square.pixelSize)
          }
        }
      }

      const finestFirst = listPixelSizes(screen.width)

      expect([...new Set(oldSizes)]).toEqual(finestFirst)
      expect([...new Set(newSizes)]).toEqual(finestFirst.toReversed())
    })

    test('is sharp everywhere before the scene ends', function endsSharp() {
      const lastBlocks = listMovingBlocks(WAVE_ENDS, {
        ...screen,
        isMirrored: false,
      })

      expect(WAVE_ENDS).toBeLessThan(SCENE_SECONDS)
      expect(lastBlocks).toEqual([])
    })

    test('changes with plain squares where no page can be read', function playsOnPhone() {
      for (const frame of FRAMES) {
        const picture = showFrame(screen, frame, false)

        expect(picture.squares).toBeUndefined()

        if (listEdgePlaces(screen, frame).length > 0) {
          const plainPixels = picture.art.flatMap(function listPaths({
            shapes,
          }) {
            return shapes.map(function readPath({ path }) {
              return path
            })
          })

          expect(plainPixels.join('').length).toBeGreaterThan(1000)
        }
      }
    })
  },
)

describe.each(SCREENS)(
  'the loose pixels in %o',
  function describeLoosePixels(screen) {
    function findPixels(seconds: number) {
      return findLoosePixels(seconds, {
        ...screen,
        isGettingDark: true,
        isMirrored: false,
        promise: RESTING_PROMISE,
        action: { kind: 'resting' },
      })
    }

    test('leave the button and come back into it', function returnHome() {
      for (const seconds of [0, SCENE_SECONDS]) {
        for (const { place } of findPixels(seconds)) {
          const way = Math.hypot(
            place.x - screen.button.x,
            place.y - screen.button.y,
          )

          expect(way).toBeLessThan(SCENE_BUTTON_RADIUS)
        }
      }
    })

    test('never jump', function moveSmoothly() {
      const longestStep = Math.hypot(screen.width, screen.height) * 0.12
      let previousPixels = findPixels(0)

      for (const frame of FRAMES) {
        const pixels = findPixels(frame * FRAME_SECONDS)

        for (const [order, { place }] of pixels.entries()) {
          const previous = previousPixels[order]?.place ?? place
          const step = Math.hypot(place.x - previous.x, place.y - previous.y)

          expect(step).toBeLessThan(longestStep)
        }

        previousPixels = pixels
      }
    })
  },
)
