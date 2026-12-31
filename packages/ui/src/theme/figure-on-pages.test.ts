import { expect, test } from 'vitest'

import { drawOnEveryPage } from './figure-on-pages'
import {
  drawScene,
  layPages,
  type PageBoard,
  type PagePiece,
  type PlacedSceneMoment,
  RESTING_PROMISE,
  type SceneShape,
} from './theme-scene/theme-scene'

const MOMENT: PlacedSceneMoment = {
  width: 400,
  height: 800,
  button: { x: 360, y: 40 },
  isGettingDark: true,
  isMirrored: false,
  promise: RESTING_PROMISE,
  action: { kind: 'pressed', time: 0.5 },
}

const FIGURE: SceneShape[] = [{ path: 'M0 0L10 10', stroke: 'ink' }]

const UNMOVED: PageBoard = {
  kind: 'board',
  pin: { x: 200, y: 400 },
  x: 0,
  y: 0,
  angle: 0,
  lean: 0,
}

function findSeenPart(piece: PagePiece) {
  const [art] = drawOnEveryPage(FIGURE, [piece], MOMENT)
  const corners = art?.seenInside ?? []
  const across = corners.map(function readAcross({ x }) {
    return x
  })

  return {
    theme: art?.theme,
    left: Math.min(...across),
    right: Math.max(...across),
  }
}

test('a figure is drawn in the ink of the old page and of the new one', function drawsTwice() {
  const pieces = layPages('new', { kind: 'whole' })
  const [onOldPage, onNewPage] = drawOnEveryPage(FIGURE, pieces, MOMENT)

  expect(onOldPage).toEqual({
    place: 'on-old-page',
    theme: 'light',
    shapes: FIGURE,
  })
  expect(onNewPage).toEqual({
    place: 'on-new-page',
    theme: 'dark',
    shapes: FIGURE,
  })
})

test('on a page that moves away, the ink moves away together with it', function followsPage() {
  const pushed = findSeenPart({ page: 'old', board: { ...UNMOVED, x: 150 } })

  expect(pushed.theme).toBe('light')
  expect(pushed.left).toBeCloseTo(150, 5)
  expect(pushed.right).toBeCloseTo(550, 5)
})

test('on a page that opens like a door, the ink gets as narrow as the page', function followsDoor() {
  const door = findSeenPart({ page: 'old', board: { ...UNMOVED, turn: 80 } })

  expect(door.right - door.left).toBeLessThan(400 * 0.25)
})

test('with the button on the left, the ink is on the mirrored page', function mirrorsInk() {
  const { art } = drawScene(
    {
      name: 'test',
      secondsToDark: 1,
      secondsToLight: 1,
      secondPress: 'turns-back',
      draw(moment) {
        const pieces: PagePiece[] = [
          { page: 'old', board: { ...UNMOVED, x: 150 } },
        ]

        return { pieces, art: drawOnEveryPage(FIGURE, pieces, moment) }
      },
    },
    { ...MOMENT, button: { x: 40, y: 40 } },
  )
  const across = (art[0]?.seenInside ?? []).map(function readAcross({ x }) {
    return x
  })

  expect(Math.min(...across)).toBeCloseTo(-150, 5)
  expect(Math.max(...across)).toBeCloseTo(250, 5)
})
