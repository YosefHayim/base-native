import { expect, test } from 'vitest'

import {
  keepLargestParts,
  matchParts,
  type Part,
  pickOldScreen,
} from './moving-parts'

function createPart(y: number, width = 10): Part {
  return { kind: 'block', x: 0, y, width, height: 10, corner: 2 }
}

const threeParts = [createPart(0), createPart(20), createPart(40)]
const fiveParts = [
  createPart(0),
  createPart(10),
  createPart(20),
  createPart(30),
  createPart(40),
]

function listTargets(oldParts: Part[], newParts: Part[]) {
  return matchParts(oldParts, newParts)
    .filter(function stays({ isLeaving }) {
      return isLeaving == false
    })
    .map(function readTarget({ to }) {
      return to
    })
}

test('every part of the new component gets exactly one part', () => {
  expect(listTargets(threeParts, fiveParts)).toEqual(fiveParts)
  expect(listTargets(fiveParts, threeParts)).toEqual(threeParts)
})

test('no part of the old component disappears without going somewhere', () => {
  expect(matchParts(fiveParts, threeParts)).toHaveLength(5)
})

test('each phone builds its component from the phone that stood there', () => {
  expect(pickOldScreen([threeParts, fiveParts], 0)).toBe(threeParts)
  expect(pickOldScreen([threeParts, fiveParts], 1)).toBe(fiveParts)
})

test('two phones after one tablet are both built from the tablet', () => {
  expect(pickOldScreen([threeParts], 0)).toBe(threeParts)
  expect(pickOldScreen([threeParts], 1)).toBe(threeParts)
})

test('of many parts the largest move, still from top to bottom', () => {
  const parts = [createPart(0, 5), createPart(20, 90), createPart(40, 50)]

  expect(keepLargestParts(parts, 2)).toEqual([parts[1], parts[2]])
})
