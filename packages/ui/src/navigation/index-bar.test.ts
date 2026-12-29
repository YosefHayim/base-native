import { describe, expect, test } from 'vitest'

import { type IndexBarGroup, placeLetterGroupFirst } from './index-bar'

const amberGroup: IndexBarGroup = {
  letter: 'A',
  names: ['Amber'],
}

const blairGroup: IndexBarGroup = {
  letter: 'B',
  names: ['Blair'],
}

const caseyGroup: IndexBarGroup = {
  letter: 'C',
  names: ['Casey'],
}

const drewGroup: IndexBarGroup = {
  letter: 'D',
  names: ['Drew'],
}

function placesTheChosenGroupFirst() {
  const groups = [amberGroup, blairGroup, caseyGroup, drewGroup]

  const placed = placeLetterGroupFirst(groups, 'C')

  expect(placed).toEqual([caseyGroup, drewGroup, amberGroup, blairGroup])
}

function placesTheLastGroupFirst() {
  const groups = [amberGroup, blairGroup, caseyGroup]

  const placed = placeLetterGroupFirst(groups, 'C')

  expect(placed).toEqual([caseyGroup, amberGroup, blairGroup])
}

function keepsTheGroupsWhenTheLetterLeads() {
  const groups = [amberGroup, blairGroup, caseyGroup]

  const placed = placeLetterGroupFirst(groups, 'A')

  expect(placed).toBe(groups)
}

function keepsTheGroupsWhenTheLetterIsMissing() {
  const groups = [amberGroup, blairGroup]

  const placed = placeLetterGroupFirst(groups, 'Z')

  expect(placed).toBe(groups)
}

function keepsAnEmptyListEmpty() {
  const groups: readonly IndexBarGroup[] = []

  const placed = placeLetterGroupFirst(groups, 'A')

  expect(placed).toBe(groups)
}

function describePlaceLetterGroupFirst() {
  test('places the chosen group first', placesTheChosenGroupFirst)
  test('places the last group first', placesTheLastGroupFirst)
  test(
    'keeps the groups when the letter already leads',
    keepsTheGroupsWhenTheLetterLeads,
  )
  test(
    'keeps the groups when the letter is missing',
    keepsTheGroupsWhenTheLetterIsMissing,
  )
  test('keeps an empty list empty', keepsAnEmptyListEmpty)
}

describe('placeLetterGroupFirst', describePlaceLetterGroupFirst)
