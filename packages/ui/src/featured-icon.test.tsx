import { render } from '@testing-library/react-native'
import { StyleSheet, Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import { FeaturedIcon } from './featured-icon'

async function rendersItsChild() {
  const view = await render(
    <FeaturedIcon entrance="none" size="xl" tone="dark">
      <Text>Star</Text>
    </FeaturedIcon>,
  )

  expect(view.getByText('Star')).toBeTruthy()
}

async function sizesThePlate() {
  const view = await render(
    <FeaturedIcon entrance="none" size="xl" tone="outline">
      <Text>Star</Text>
    </FeaturedIcon>,
  )
  const node = view.container.queryAll(isView)[0]!
  const look = StyleSheet.flatten(node.props['style'])

  expect(look.width).toBe(56)
  expect(look.height).toBe(56)
}

describe('FeaturedIcon', function describeFeaturedIcon() {
  test('renders its child', rendersItsChild)
  test('sizes the plate', sizesThePlate)
})

function isView(instance: { type: string }) {
  return instance.type == 'View'
}
