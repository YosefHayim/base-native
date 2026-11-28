import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { QrCode } from './qr-code'

async function drawsASizedSymbol() {
  const view = await render(<QrCode size="s" text="HELLO" />)
  const svgs = view.root?.queryAll(function findSvg(node) {
    return node.type == 'Svg'
  })

  expect(svgs?.[0]?.props.height).toBe(96)
  expect(svgs?.[0]?.props.viewBox).toBe('0 0 29 29')
}

async function drawsDifferentModulesForDifferentText() {
  const hello = await render(<QrCode text="HELLO" />)
  const world = await render(<QrCode text="WORLD" />)
  const helloCells = hello.root?.queryAll(function findRect(node) {
    return node.type == 'Rect'
  })
  const worldCells = world.root?.queryAll(function findRect(node) {
    return node.type == 'Rect'
  })

  expect(helloCells?.length).toBeGreaterThan(0)
  expect(worldCells?.length).toBeGreaterThan(0)
  expect(helloCells?.length).not.toBe(worldCells?.length)
}

describe('QrCode', function describeQrCode() {
  test('draws a sized symbol', drawsASizedSymbol)
  test(
    'draws different modules for different text',
    drawsDifferentModulesForDifferentText,
  )
})
