import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Progress } from './progress'

async function reportsTheValue() {
  const view = await render(<Progress value={40} />)
  const bar = view.root?.queryAll(function findBar(node) {
    return node.props.accessibilityRole == 'progressbar'
  })[0]

  expect(bar?.props.accessibilityValue).toEqual({
    min: 0,
    max: 100,
    now: 40,
  })
}

async function clampsAnOutOfRangeValue() {
  const view = await render(<Progress value={140} />)
  const bar = view.root?.queryAll(function findBar(node) {
    return node.props.accessibilityRole == 'progressbar'
  })[0]

  expect(bar?.props.accessibilityValue.now).toBe(100)
}

describe('Progress', function describeProgress() {
  test('reports the value', reportsTheValue)
  test('clamps an out of range value', clampsAnOutOfRangeValue)
})
