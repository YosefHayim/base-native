import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { CheckMark } from './check-mark'

async function drawsTheSixteenPointCheck() {
  const view = await render(<CheckMark />)
  const svg = view.root!.queryAll(
    function isSvg(node) {
      return node.type == 'Svg'
    },
    { includeSelf: true },
  )[0]!
  const path = view.root!.queryAll(function isPath(node) {
    return node.type == 'Path'
  })[0]!

  expect(svg.props['width']).toBe(16)
  expect(svg.props['height']).toBe(16)
  expect(path.props['d']).toBe('M3.2 8.4 6.4 11.6 12.8 4.4')
}

describe('CheckMark', function describeCheckMark() {
  test('draws the sixteen point check', drawsTheSixteenPointCheck)
})
