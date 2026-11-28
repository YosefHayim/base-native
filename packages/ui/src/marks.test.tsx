import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { ChevronDownMark, GripMark, SearchMark } from './marks'

async function drawsTheSearchMark() {
  const view = await render(<SearchMark color="#123456" size={24} />)
  const paths = view.root?.queryAll(function findPath(node) {
    return node.type == 'Path'
  })
  const circles = view.root?.queryAll(function findCircle(node) {
    return node.type == 'Circle'
  })

  expect(view.root?.props['height']).toBe(24)
  expect(paths?.[0]?.props['d']).toBe('m21 21-4.3-4.3')
  expect(circles?.[0]?.props['stroke']).toBe('#123456')
}

async function drawsTheGripPips() {
  const view = await render(<GripMark />)
  const circles = view.root?.queryAll(function findCircle(node) {
    return node.type == 'Circle'
  })
  const chevron = await render(<ChevronDownMark />)
  const chevronPaths = chevron.root?.queryAll(function findPath(node) {
    return node.type == 'Path'
  })

  expect(circles).toHaveLength(6)
  expect(circles?.[0]?.props['cx']).toBe(9)
  expect(chevronPaths).toHaveLength(1)
}

describe('Marks', function describeMarks() {
  test('draws the search mark', drawsTheSearchMark)
  test('draws the grip pips', drawsTheGripPips)
})
