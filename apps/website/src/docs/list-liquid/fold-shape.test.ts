import { expect, test } from 'vitest'

import {
  readOpenFront,
  readRowLook,
  readShareOfWay,
  readShiftBelow,
  readSwelling,
} from './fold-shape'

test('a long group only moves as far as somebody can see', () => {
  const formsWith63Rows = { fullHeight: 2220, heightInView: 500 }
  const shortGroup = { fullHeight: 155, heightInView: 500 }

  expect(readOpenFront(formsWith63Rows)).toBeLessThan(600)
  expect(readOpenFront(shortGroup)).toBe(155)
})

test('nothing jumps at the start or at the end of a movement', () => {
  const opened = { isOpen: true, fullHeight: 155 }
  const closed = { isOpen: false, fullHeight: 155 }

  // The page has the final layout, so at the start everything is moved back.
  expect(readShiftBelow({ ...opened, front: 0 })).toBe(-155)
  expect(readShiftBelow({ ...opened, front: 155 })).toBe(0)
  expect(readShiftBelow({ ...closed, front: 155 })).toBe(155)
  expect(readShiftBelow({ ...closed, front: 0 })).toBe(0)
})

test('a second press turns around from the same place', () => {
  const front = 90
  const whileOpening = readShiftBelow({ isOpen: true, front, fullHeight: 155 })
  const whileClosing = readShiftBelow({ isOpen: false, front, fullHeight: 155 })

  // The layout differs by the height of the group, the picture doesn't.
  expect(whileOpening + 155).toBe(whileClosing)
})

test('the rows come out one after another and never touch the title below', () => {
  const rowHeight = 32
  const rowTops = [6, 41, 76]
  const front = 60
  const [first, second, third] = rowTops.map(function lookAtRow(top) {
    return readRowLook(top, front)
  })

  expect(first).toEqual({ opacity: 1, lift: -0 })
  expect(second?.opacity).toBeGreaterThan(0)
  expect(second?.opacity).toBeLessThan(1)
  expect(third?.opacity).toBe(0)

  for (const top of rowTops) {
    // Half of a row stands above the front as soon as it can be read.
    const seenAt = top + rowHeight

    expect(readRowLook(top, seenAt - rowHeight / 2).opacity).toBeLessThan(0.5)
  }
})

test('the highlight swells on the way and is itself at both ends', () => {
  expect(readSwelling(0)).toBe(0)
  expect(readSwelling(0.5)).toBeGreaterThan(8)
  expect(readSwelling(1)).toBe(0)
  expect(readShareOfWay({ front: 0, start: 0, goal: 0 })).toBe(1)
})
