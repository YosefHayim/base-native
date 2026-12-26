import { describe, expect, test } from 'vitest'

import {
  type IconName,
  listIconGroups,
  listIconNames,
  readIconDefinition,
} from './icon-registry'

const NAMES_FROM_VERSION_2 = [
  'arrow-down',
  'arrow-up',
  'check',
  'chevron-down',
  'chevron-left',
  'chevron-right',
  'chevron-up',
  'close',
  'dot',
  'ellipsis',
  'grip',
  'info',
  'menu',
  'minus',
  'plus',
  'search',
  'warning',
]

function keepsTheNamesAppsAlreadyUse() {
  expect(listIconNames()).toEqual(expect.arrayContaining(NAMES_FROM_VERSION_2))
}

function showsEveryIconInExactlyOneGroup() {
  const groupedNames = listIconGroups().flatMap(function readNames(group) {
    return group.iconNames
  })

  expect(groupedNames.toSorted()).toEqual(listIconNames().toSorted())
}

function drawsSomethingForEveryName() {
  for (const name of listIconNames()) {
    expect(readIconDefinition(name).shapes, name).not.toHaveLength(0)
  }
}

function givesEveryShapeOfAnIconItsOwnId() {
  for (const name of listIconNames()) {
    const ids = readIconDefinition(name).shapes.map(function readId(shape) {
      return shape.id
    })

    expect(new Set(ids).size, name).toBe(ids.length)
  }
}

function throwsWhenTheNameIsUnknown() {
  const unknown = 'not-an-icon' as IconName

  expect(function readUnknownIcon() {
    readIconDefinition(unknown)
  }).toThrow('icon name is unknown')
}

function describeIconSet() {
  test('keeps the names apps already use', keepsTheNamesAppsAlreadyUse)
  test('shows every icon in exactly one group', showsEveryIconInExactlyOneGroup)
  test('draws something for every name', drawsSomethingForEveryName)
  test('gives every shape its own id', givesEveryShapeOfAnIconItsOwnId)
  test('throws when the name is unknown', throwsWhenTheNameIsUnknown)
}

describe('icon set', describeIconSet)
