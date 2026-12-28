import { expect, test } from 'vitest'

import { matchParts, type Part, placeParts } from './moving-parts'

function createPart(y: number): Part {
  return { kind: 'block', x: 0, y, width: 10, height: 10, corner: 2 }
}

const threeParts = [createPart(0), createPart(20), createPart(40)]
const fiveParts = [0, 10, 20, 30, 40].map(createPart)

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

test('a component stands in the middle, and a tall one starts at the top', () => {
  const small = { height: 100, isScreen: false, parts: [createPart(0)] }
  const tall = { height: 900, isScreen: false, parts: [createPart(0)] }

  expect(placeParts(small, 760)[0]?.y).toBe(330)
  expect(placeParts(tall, 760)[0]?.y).toBe(20)
})
