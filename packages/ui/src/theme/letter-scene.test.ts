import { expect, test } from 'vitest'

import { findMovingHalf, findRestingHalf, liftPoint } from './letter-paper'
import { findLetter, letterScene, SLOT_REACH } from './letter-scene'
import {
  type PagePiece,
  type PlacedSceneMoment,
  RESTING_PROMISE,
} from './theme-scene/theme-scene'

const SCREENS = [
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 845, button: { x: 352, y: 98 } },
  { width: 390, height: 844, button: { x: 352, y: 700 } },
  { width: 1435, height: 901, button: { x: 1080, y: 620 } },
]
const STEPS = 100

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

function readTopAndBottom({ cut }: PagePiece) {
  const down = (cut?.outline ?? []).map(function readY({ y }) {
    return y
  })

  return { top: Math.min(...down), bottom: Math.max(...down) }
}

test('both halves of the page meet in one crease, on a whole pixel', function meetsInCrease() {
  for (const screen of SCREENS) {
    for (const isGettingDark of [true, false]) {
      let foldedPictures = 0

      for (const step of Array(STEPS).keys()) {
        const moment = describeMoment(screen, isGettingDark, step / STEPS)
        const [, restingHalf, movingHalf] = letterScene.draw(moment).pieces

        if (restingHalf != null && movingHalf?.board != null) {
          const resting = readTopAndBottom(restingHalf)
          const moving = readTopAndBottom(movingHalf)
          const crease = movingHalf.board.pin.y

          foldedPictures += 1
          expect([resting.top, resting.bottom]).toContain(crease)
          expect([moving.top, moving.bottom]).toContain(crease)
          expect(Number.isInteger(crease)).toBe(true)
        }
      }

      expect(foldedPictures).toBeGreaterThan(5)
    }
  }
})

test('something already moves 0.1 seconds after the press', function answersAtOnce() {
  for (const screen of SCREENS) {
    for (const isGettingDark of [true, false]) {
      const pressed = letterScene.draw(describeMoment(screen, isGettingDark, 0))
      const soonTime = 0.1 / letterScene.secondsToDark
      const soon = letterScene.draw(
        describeMoment(screen, isGettingDark, soonTime),
      )

      // The pages aren't open yet, so the movement must be in the drawings.
      expect(soon.pieces).toEqual([{ page: 'old' }])
      expect(soon.art).not.toEqual(pressed.art)
    }
  }
})

test('the moving half stays joined to the resting one, and ends exactly on it', function foldsOnto() {
  const pile = { left: 40, top: 0, width: 200, height: 120 }

  for (const goes of ['up', 'right'] as const) {
    const resting = findRestingHalf(pile, goes)
    const moving = findMovingHalf(pile, goes)
    let creaseCorner = { x: moving.left, y: moving.top }
    let freeCorner = { x: moving.left, y: moving.top + moving.height }
    let coveredCorner = { x: resting.left, y: resting.top }

    if (goes == 'right') {
      creaseCorner = { x: resting.left, y: resting.top }
      freeCorner = { x: moving.left, y: moving.top }
      coveredCorner = { x: resting.left + resting.width, y: resting.top }
    }

    for (let angle = 0; angle <= 180; angle += 10) {
      const lifted = liftPoint({ goes, angle, moving }, creaseCorner)

      expect(lifted.x).toBeCloseTo(creaseCorner.x, 6)
      expect(lifted.y).toBeCloseTo(creaseCorner.y, 6)
      expect(lifted.z).toBeCloseTo(0, 6)
    }

    const folded = liftPoint({ goes, angle: 180, moving }, freeCorner)

    expect(folded.x).toBeCloseTo(coveredCorner.x, 6)
    expect(folded.y).toBeCloseTo(coveredCorner.y, 6)
  }
})

test('the letter starts where the last fold left the paper', function takesOff() {
  for (const screen of SCREENS) {
    const letter = findLetter(0, describeMoment(screen, true, 0))
    const isInLowerCorner = screen.button.y > screen.height / 2
    const right = letter.middle.x + letter.width / 2
    let edge = letter.middle.y - letter.height / 2
    let corner = 0

    if (isInLowerCorner) {
      edge = letter.middle.y + letter.height / 2
      corner = screen.height
    }

    expect(Math.abs(right - screen.width)).toBeLessThanOrEqual(1)
    expect(Math.abs(edge - corner)).toBeLessThanOrEqual(1)
    expect(letter.width).toBeCloseTo(screen.width / 8, 0)
    expect(letter.height).toBeCloseTo(screen.height / 8, 0)
  }
})

test('the letter goes through the slot and disappears in it', function isPosted() {
  for (const screen of SCREENS) {
    const { button } = screen

    for (let posted = 0.56; posted <= 1; posted += 0.02) {
      const letter = findLetter(posted, describeMoment(screen, true, 0))
      // A wide letter has turned, so its short side is the one that goes in.
      const narrowSide = Math.min(letter.width, letter.height)

      expect(letter.middle.x).toBeCloseTo(button.x, 6)
      expect(Math.abs(letter.tilt) % 90).toBeCloseTo(0, 6)
      expect(narrowSide).toBeLessThan(SLOT_REACH * 2)
      expect(letter.hiddenBelow).toBe(button.y)
    }

    const letter = findLetter(1, describeMoment(screen, true, 0))
    const longSide = Math.max(letter.width, letter.height)

    expect(letter.middle.y - longSide / 2).toBeGreaterThan(button.y)
  }
})

test('the letter never jumps on its way', function fliesSmoothly() {
  for (const screen of SCREENS) {
    const farthest = Math.hypot(screen.width, screen.height)
    let last = findLetter(0, describeMoment(screen, true, 0)).middle

    for (const step of Array(STEPS).keys()) {
      const posted = (step + 1) / STEPS
      const { middle } = findLetter(posted, describeMoment(screen, true, 0))
      const distance = Math.hypot(middle.x - last.x, middle.y - last.y)

      expect(distance).toBeLessThan(farthest * 0.04 + 3)
      last = middle
    }
  }
})

test('the button always shows a sign or the slot', function isNeverEmpty() {
  for (const screen of SCREENS) {
    for (const isGettingDark of [true, false]) {
      for (const step of Array(STEPS * 2).keys()) {
        const time = step / (STEPS * 2)
        const { art } = letterScene.draw(
          describeMoment(screen, isGettingDark, time),
        )
        const shapes = art.flatMap(function listShapes(layer) {
          return layer.shapes
        })

        const hasSlot = shapes.some(function isSlot({ fill }) {
          return fill == '#09090b'
        })
        const hasSign = shapes.some(function isSign({
          stroke,
          transform = '',
        }) {
          const writtenScale = transform.split('scale(').at(-1) ?? ''

          return stroke == 'ink' && Number.parseFloat(writtenScale) > 0.4
        })

        expect(hasSlot || hasSign, `${isGettingDark} ${time}`).toBe(true)
      }
    }
  }
})
