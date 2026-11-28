import { render } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import { describe, expect, test } from 'vitest'

import { Dot } from './dot'

async function sizesTheSmallDot() {
  const view = await render(<Dot entrance="none" size="s" />)
  const node = view.container.queryAll(isView)[0]!
  const look = StyleSheet.flatten(node.props['style'])

  expect(look.width).toBe(6)
  expect(look.height).toBe(6)
}

async function sizesTheExtraLargeDot() {
  const view = await render(<Dot entrance="none" size="xl" />)
  const node = view.container.queryAll(isView)[0]!
  const look = StyleSheet.flatten(node.props['style'])

  expect(look.width).toBe(12)
  expect(look.height).toBe(12)
}

describe('Dot', function describeDot() {
  test('sizes the small dot', sizesTheSmallDot)
  test('sizes the extra large dot', sizesTheExtraLargeDot)
})

function isView(instance: { type: string }) {
  return instance.type == 'View'
}
