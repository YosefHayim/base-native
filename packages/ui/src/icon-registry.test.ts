import { describe, expect, test } from 'vitest'

import {
  type IconName,
  listIconNames,
  readIconDefinition,
} from './icon-registry'

function listsEveryRegisteredIcon() {
  const names = listIconNames()

  expect(names.length).toBeGreaterThan(10)
  expect(new Set(names).size).toBe(names.length)
  expect(names).toContain('search')
  expect(names).toContain('warning')
}

function sharesOneCanvasAndStrokeWeight() {
  const definitions = listIconNames().map(function readDefinition(name) {
    return readIconDefinition(name)
  })
  const viewBoxes = definitions.map(function readViewBox(definition) {
    return definition.viewBox
  })
  const strokes = definitions.map(function readStroke(definition) {
    return definition.strokeWidth
  })

  expect(new Set(viewBoxes).size).toBe(1)
  expect(new Set(strokes).size).toBe(1)
}

function givesEveryIconAtLeastOneShape() {
  for (const name of listIconNames()) {
    expect(readIconDefinition(name).shapes.length).toBeGreaterThan(0)
  }
}

function throwsWhenTheNameIsUnknown() {
  const unknown = 'not-an-icon' as IconName

  expect(function readUnknownIcon() {
    readIconDefinition(unknown)
  }).toThrow('icon name is unknown')
}

function describeListIconNames() {
  test('lists every registered icon', listsEveryRegisteredIcon)
  test('shares one canvas and stroke weight', sharesOneCanvasAndStrokeWeight)
  test('gives every icon at least one shape', givesEveryIconAtLeastOneShape)
}

function describeReadIconDefinition() {
  test('throws when the name is unknown', throwsWhenTheNameIsUnknown)
}

describe('listIconNames', describeListIconNames)
describe('readIconDefinition', describeReadIconDefinition)
