import { describe, expect, test } from 'vitest'

import { octopusScene } from './octopus-scene'
import { penguinScene } from './penguin-scene'
import type { Point } from './spread-outlines'
import { turnPoint } from './theme-scene/looks'
import {
  drawScene,
  type PageBoard,
  RESTING_PROMISE,
  type SceneScreen,
} from './theme-scene/theme-scene'

const SCREENS: SceneScreen[] = [
  { width: 390, height: 844, button: { x: 352, y: 98 } },
  { width: 390, height: 844, button: { x: 38, y: 98 } },
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 844, height: 390, button: { x: 806, y: 60 } },
  { width: 1440, height: 900, button: { x: 1400, y: 110 } },
  { width: 1440, height: 900, button: { x: 40, y: 110 } },
]

const PICTURES = 240

// Which place of the page is seen at this place of the screen.
function findPlaceOnPage(
  place: Point,
  board: PageBoard,
  { width }: SceneScreen,
): Point {
  const { pin, x, y, angle, depth = 0, viewingDistance = width * 3 } = board
  const closer = viewingDistance / (viewingDistance + depth)

  const beforeMove = {
    x: (place.x - pin.x) / closer - x,
    y: (place.y - pin.y) / closer - y,
  }
  const beforeTurn = turnPoint(beforeMove, -angle)

  return { x: beforeTurn.x + pin.x, y: beforeTurn.y + pin.y }
}

// When all four corners of the screen show the page, so does all between them.
function measureUncoveredEdge(board: PageBoard, screen: SceneScreen): number {
  const { width, height } = screen
  const corners = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: 0, y: height },
    { x: width, y: height },
  ]

  const uncovered = corners.map(function measureCorner(corner) {
    const { x, y } = findPlaceOnPage(corner, board, screen)

    return Math.max(-x, x - width, -y, y - height)
  })

  return Math.max(...uncovered)
}

describe.each([penguinScene, octopusScene])(
  'the $name',
  function inScene(scene) {
    describe.each(SCREENS)(
      'on $width x $height with the button at $button.x',
      function onScreen(screen) {
        test.each([true, false])(
          'nothing behind the pages is ever seen (getting dark: %s)',
          function coversTheScreen(isGettingDark) {
            for (const picture of Array(PICTURES + 1).keys()) {
              const time = picture / PICTURES

              const { pieces, backdrop } = drawScene(scene, {
                ...screen,
                isGettingDark,
                promise: RESTING_PROMISE,
                action: { kind: 'pressed', time },
              })
              const lowestPage = pieces[0]

              expect(backdrop).toBeUndefined()
              expect(lowestPage).toBeDefined()
              expect(lowestPage?.cut).toBeUndefined()

              if (lowestPage?.board == null) {
                continue
              }

              // The check looks at a page that is flat on the screen.
              expect(lowestPage.board).toMatchObject({ lean: 0 })
              expect(
                measureUncoveredEdge(lowestPage.board, screen),
                `at ${time}`,
              ).toBeLessThanOrEqual(0)
            }
          },
        )
      },
    )
  },
)
