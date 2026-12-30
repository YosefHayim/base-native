import { describe, expect, test } from 'vitest'
import { TOUCH_SIDE } from '../design/design'
import {
  isTravelDone,
  moveTravel,
  placeMenu,
  placeOnStage,
  readEdgeFades,
  readRowLight,
  type Travel,
} from './menu-button-places'
import { drawThread } from './menu-button-thread'

const PHONE = { width: 390, height: 844 }
const DESKTOP = { width: 1280, height: 900 }
const FIVE_ROWS = 270
const FORTY_ROWS = 2160
const FRAME_SECONDS = 1 / 60

interface TestedMenu {
  left: number
  top?: number
  stage?: { width: number; height: number }
  rowsHeight?: number
  iconSize?: number
  bottomInset?: number
}

function openMenu({
  left,
  top = 70,
  stage = PHONE,
  rowsHeight = FIVE_ROWS,
  iconSize = 24,
  bottomInset = 0,
}: TestedMenu) {
  const place = placeMenu({
    button: { left, top, width: TOUCH_SIDE, height: TOUCH_SIDE },
    stage,
    iconSize,
    gap: 12,
    rowsHeight,
    topInset: 0,
    bottomInset,
  })
  const picture = drawThread(1, place.room)

  return { place, picture, frame: placeOnStage(place, picture) }
}

function countLines(thread: string) {
  return thread.split('M').length - 1
}

function readPoints(thread: string) {
  return thread
    .slice(1)
    .split('L')
    .map(function readPoint(step) {
      const [x = 0, y = 0] = step.split(' ').map(Number)

      return { x, y }
    })
}

// How far the thread turns from one step to the next, in degrees.
function readSharpestTurn(thread: string) {
  const points = readPoints(thread)
  let sharpestTurn = 0
  let lastAngle: number | null = null

  for (const [order, point] of points.entries()) {
    const lastPoint = points[order - 1] ?? point
    const step = Math.hypot(point.x - lastPoint.x, point.y - lastPoint.y)

    // The places are rounded, so a tiny step points nowhere.
    if (step < 0.2) {
      continue
    }

    const angle = Math.atan2(point.y - lastPoint.y, point.x - lastPoint.x)

    if (lastAngle != null) {
      const turn = Math.abs(angle - lastAngle)
      const shortestTurn = Math.min(turn, Math.PI * 2 - turn)

      sharpestTurn = Math.max(sharpestTurn, (shortestTurn * 180) / Math.PI)
    }

    lastAngle = angle
  }

  return sharpestTurn
}

describe('the thread', function describeThread() {
  test('starts as three lines and is one unbroken line in the open menu', function joinsLines() {
    const { place, picture } = openMenu({ left: 334 })
    const closed = drawThread(0, place.room)

    expect(countLines(closed.thread)).toBe(3)
    expect(countLines(picture.thread)).toBe(1)
  })

  test('has no gap once its three lines have met', function staysJoined() {
    const { place } = openMenu({ left: 334 })

    for (const progress of [0.16, 0.3, 0.5, 0.7, 0.9, 1]) {
      const { thread } = drawThread(progress, place.room)

      expect(countLines(thread)).toBe(1)
    }
  })

  test('its two ends cross in the middle of the button', function crossesEnds() {
    const { picture } = openMenu({ left: 334 })
    const points = readPoints(picture.thread)

    expect(points.at(0)).toEqual({ x: -6.5, y: -6.5 })
    expect(points.at(1)).toEqual({ x: 6.5, y: 6.5 })
    expect(points.at(-2)).toEqual({ x: -6.5, y: 6.5 })
    expect(points.at(-1)).toEqual({ x: 6.5, y: -6.5 })
  })

  test('has no kink where the cross becomes the edge, at any size', function bendsSoftly() {
    for (const iconSize of [16, 18, 24, 32, 44]) {
      for (const left of [334, 340, 346]) {
        const { picture } = openMenu({ left, iconSize })

        expect(readSharpestTurn(picture.thread)).toBeLessThan(12)
      }
    }
  })
})

describe('the place of the menu', function describePlace() {
  test('on a phone it is as wide as the screen, with room at both sides', function fillsPhone() {
    const { place, frame } = openMenu({ left: 334 })

    expect(place.fillsWindow).toBe(true)
    expect(frame.left).toBe(12)
    expect(frame.left + frame.width).toBe(PHONE.width - 12)
  })

  test('a button at the left opens the same menu in a mirror', function mirrorsMenu() {
    const atRight = openMenu({ left: 330 }).frame
    const atLeft = openMenu({ left: PHONE.width - 330 - 44 }).frame

    expect(atLeft.left).toBeCloseTo(PHONE.width - atRight.left - atRight.width)
    expect(atLeft.width).toBeCloseTo(atRight.width)
    expect(atLeft.top).toBe(atRight.top)
  })

  test('on a desktop it stays narrow and the page stays in sight', function staysNarrow() {
    const { place, frame } = openMenu({ left: 760, stage: DESKTOP })

    expect(place.fillsWindow).toBe(false)
    expect(frame.width).toBe(400)
    expect(frame.left + frame.width).toBe(804)
  })

  test('a long menu ends above the bar of the phone', function endsAboveBar() {
    const { frame } = openMenu({
      left: 334,
      rowsHeight: FORTY_ROWS,
      bottomInset: 34,
    })

    expect(frame.top + frame.height).toBe(PHONE.height - 34 - 12)
  })

  test('without room below its button it opens upwards', function opensUpwards() {
    const { frame } = openMenu({ left: 334, top: 780 })

    expect(frame.top + frame.height).toBe(780 - 12)
    expect(frame.height).toBe(FIVE_ROWS + 28)
  })
})

describe('the rows', function describeRows() {
  test('a row shows only after the edge has passed it', function waitsForEdge() {
    const row = { rowTop: 68, rowHeight: 54, menuHeight: 298 }

    expect(readRowLight({ ...row, openedHeight: 68 })).toBe(0)
    expect(readRowLight({ ...row, openedHeight: 140 })).toBe(1)
  })

  test('every row can be read in the open menu, the last one too', function showsLastRow() {
    for (const rowTop of [14, 122, 230, 900]) {
      const light = readRowLight({
        rowTop,
        rowHeight: 54,
        menuHeight: 298,
        openedHeight: 298,
      })

      expect(light).toBe(1)
    }
  })
})

describe('the fade of a long menu', function describeFade() {
  test('shows only on the side where more rows wait', function fadesOpenSides() {
    const hiddenHeight = 300

    expect(readEdgeFades({ scrolled: 0, hiddenHeight })).toEqual({
      top: 0,
      bottom: 1,
    })
    expect(readEdgeFades({ scrolled: 150, hiddenHeight })).toEqual({
      top: 1,
      bottom: 1,
    })
    expect(readEdgeFades({ scrolled: 300, hiddenHeight })).toEqual({
      top: 1,
      bottom: 0,
    })
  })

  test('a menu that fits has none', function staysClear() {
    expect(readEdgeFades({ scrolled: 0, hiddenHeight: 0 })).toEqual({
      top: 0,
      bottom: 0,
    })
  })
})

describe('turning around', function describeTurning() {
  function move(
    start: Travel,
    goal: number,
    frames: number,
    isHurried = false,
  ) {
    let last = start
    const next = Array.from({ length: frames }, function moveOneFrame() {
      last = moveTravel({ pose: last, goal, seconds: FRAME_SECONDS, isHurried })

      return last
    })

    return [start, ...next]
  }

  function isClosed(travel: Travel) {
    return isTravelDone(travel, 0)
  }

  test('a press on the way goes back from there, without a jump', function turnsAround() {
    const opening = move({ progress: 0, speed: 0 }, 1, 24)
    const halfOpen = opening.at(-1) ?? { progress: 0, speed: 0 }
    const closing = move(halfOpen, 0, 60)

    expect(halfOpen.progress).toBeGreaterThan(0.3)
    expect(halfOpen.progress).toBeLessThan(0.7)
    expect(isTravelDone(closing.at(-1) ?? halfOpen, 0)).toBe(true)

    for (const [order, travel] of closing.entries()) {
      const last = closing[order - 1] ?? travel

      expect(Math.abs(travel.progress - last.progress)).toBeLessThan(0.03)
    }
  })

  test('a chosen row that waits closes the menu twice as fast', function hurriesBack() {
    const open = { progress: 1, speed: 0 }
    const usualWay = move(open, 0, 60)
    const hurriedWay = move(open, 0, 60, true)
    const usualFrames = usualWay.findIndex(isClosed)
    const hurriedFrames = hurriedWay.findIndex(isClosed)

    expect(hurriedFrames).toBeGreaterThan(0)
    expect(hurriedFrames / usualFrames).toBeCloseTo(0.5, 1)
  })

  test('the menu is open in under a second', function opensInTime() {
    const opening = move({ progress: 0, speed: 0 }, 1, 58)

    expect(isTravelDone(opening.at(-1) ?? { progress: 0, speed: 0 }, 1)).toBe(
      true,
    )
  })
})
