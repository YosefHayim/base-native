import { expect, test } from 'vitest'

import {
  describeMeter,
  mixMeters,
  readMeterRoom,
  readShade,
  readShareOfTotal,
} from './stacked-meter-rules'

const photos = { id: 'photos', label: 'Photos', amount: 60 }
const apps = { id: 'apps', label: 'Apps', amount: 30 }
const music = { id: 'music', label: 'Music', amount: 10 }

test('what no part uses is free', function countsFreeRoom() {
  const room = readMeterRoom([photos, apps], 128)

  expect(room).toEqual({ used: 90, free: 38, over: 0, barTotal: 128 })
})

test('more than there is fills the bar and says by how much', function countsOver() {
  const room = readMeterRoom([photos, apps, music], 80)

  expect(room).toEqual({ used: 100, free: 0, over: 20, barTotal: 100 })
})

test('a broken amount takes no room', function ignoresBrokenAmounts() {
  const parts = [
    { ...photos, amount: -5 },
    { ...apps, amount: Number.NaN },
  ]

  expect(readMeterRoom(parts, 50).used).toBe(0)
  expect(readShareOfTotal(5, 0)).toBe(0)
})

test('two parts never get the same shade', function keepsShadesApart() {
  const shades = [0, 1, 2, 3, 4, 5].map(function readOne(place) {
    return readShade(place, 6)
  })

  expect(new Set(shades).size).toBe(6)
  expect(shades.at(-1)).toBeCloseTo(0.28)
})

test('a part that left shrinks where it was', function shrinksInPlace() {
  const from = describeMeter({
    parts: [photos, apps, music],
    barTotal: 128,
    chosenId: null,
  })
  const to = describeMeter({
    parts: [photos, music],
    barTotal: 128,
    chosenId: null,
  })

  const halfway = mixMeters({ from, to, share: 0.5 })
  const halfwayAmounts = halfway.parts.map(function readAmount(part) {
    return [part.id, part.amount]
  })

  expect(halfwayAmounts).toEqual([
    ['photos', 60],
    ['apps', 15],
    ['music', 10],
  ])
})

test('a new part grows from nothing', function growsNewPart() {
  const from = describeMeter({ parts: [photos], barTotal: 128, chosenId: null })
  const to = describeMeter({
    parts: [photos, music],
    barTotal: 128,
    chosenId: null,
  })

  expect(mixMeters({ from, to, share: 0.5 }).parts[1]?.amount).toBe(5)
})

test('the parts beside the chosen one step back', function stepsBack() {
  const { parts } = describeMeter({
    parts: [photos, apps],
    barTotal: 128,
    chosenId: 'apps',
  })

  expect(parts[0]?.presence).toBe(0)
  expect(parts[1]?.presence).toBe(1)
})
