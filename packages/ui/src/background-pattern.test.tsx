import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { BackgroundPattern } from './background-pattern'

async function drawsTheGridLines() {
  const view = await render(<BackgroundPattern />)
  const lines = view.root!.queryAll(function isLine(node) {
    return node.type == 'Line'
  })

  expect(lines.length).toBe(16)
}

async function drawsThreeRingsForCircles() {
  const view = await render(
    <BackgroundPattern height={60} kind="circles" width={100} />,
  )
  const svg = view.root!.queryAll(function isSvg(node) {
    return node.type == 'Svg'
  })[0]!
  const circles = view.root!.queryAll(function isCircle(node) {
    return node.type == 'Circle'
  })

  expect(svg.props['width']).toBe(100)
  expect(svg.props['height']).toBe(60)
  expect(circles.length).toBe(3)
}

describe('BackgroundPattern', function describeBackgroundPattern() {
  test('draws the grid lines', drawsTheGridLines)
  test('draws three rings for circles', drawsThreeRingsForCircles)
})
