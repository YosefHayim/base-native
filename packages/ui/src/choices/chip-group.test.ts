import { expect, test } from 'vitest'

import { readCenteredOffset } from './centered-offset'
import {
  type ChipGroupChip,
  listFoldedChips,
  pressOneOfSeveral,
} from './chip-group-rules'

const chips: ChipGroupChip[] = [
  { value: 'wifi', label: 'Wi-Fi' },
  { value: 'parking', label: 'Parking' },
  { value: 'pool', label: 'Pool' },
  { value: 'sauna', label: 'Sauna' },
  { value: 'garden', label: 'Garden' },
]

function listVisibleValues(visibleCount: number, keptValues: string[]) {
  const visibleChips = listFoldedChips({ chips, visibleCount, keptValues })

  return visibleChips.map(function readValue(chip) {
    return chip.value
  })
}

test('a second press takes a choice away again', function takesAway() {
  const nextValues = pressOneOfSeveral({
    chosenValues: ['wifi', 'pool'],
    pressedValue: 'wifi',
    limit: null,
  })

  expect(nextValues).toEqual(['pool'])
})

test('nothing more can be chosen at the limit', function stopsAtLimit() {
  const nextValues = pressOneOfSeveral({
    chosenValues: ['wifi', 'pool'],
    pressedValue: 'sauna',
    limit: 2,
  })

  expect(nextValues).toBeNull()
})

test('at the limit a choice can still be taken away', function letsGo() {
  const nextValues = pressOneOfSeveral({
    chosenValues: ['wifi', 'pool'],
    pressedValue: 'pool',
    limit: 2,
  })

  expect(nextValues).toEqual(['wifi'])
})

test('a folded group shows the first chips', function foldsGroup() {
  expect(listVisibleValues(2, [])).toEqual(['wifi', 'parking'])
})

test('a folded group never hides a choice', function keepsChoice() {
  expect(listVisibleValues(2, ['sauna'])).toEqual(['wifi', 'parking', 'sauna'])
})

test('a pressed chip comes to the middle and never past the ends', function centersChip() {
  const line = { contentLength: 600, windowLength: 200, countsBackwards: false }

  expect(readCenteredOffset({ ...line, center: 300 })).toBe(200)
  expect(readCenteredOffset({ ...line, center: 40 })).toBe(0)
  expect(readCenteredOffset({ ...line, center: 590 })).toBe(400)
  expect(
    readCenteredOffset({ ...line, center: 590, countsBackwards: true }),
  ).toBe(0)
})

test('one last chip is shown instead of "1 more"', function showsLastChip() {
  expect(listVisibleValues(4, [])).toHaveLength(5)
  expect(listVisibleValues(3, ['garden'])).toHaveLength(5)
})
