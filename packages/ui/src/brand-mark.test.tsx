import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { BrandMark } from './brand-mark'

async function drawsTheSixteenPointMark() {
  const view = await render(<BrandMark />)
  const svg = view.root!.queryAll(
    function isSvg(node) {
      return node.type == 'Svg'
    },
    { includeSelf: true },
  )[0]!
  const rectangles = view.root!.queryAll(function isRect(node) {
    return node.type == 'Rect'
  })

  expect(svg.props['width']).toBe(16)
  expect(svg.props['height']).toBe(16)
  expect(rectangles.length).toBe(2)
}

describe('BrandMark', function describeBrandMark() {
  test('draws the sixteen point mark', drawsTheSixteenPointMark)
})
