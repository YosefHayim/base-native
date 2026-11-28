import { render } from '@testing-library/react-native'
import { StyleSheet, Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import { Skeleton } from './skeleton'
import { theme } from './theme'

interface RenderedNode {
  props?: { style?: Parameters<typeof StyleSheet.flatten>[0] }
  children?: RenderedNode[] | null
}

function hasRing(node: RenderedNode | null): boolean {
  if (node == null) {
    return false
  }

  const style = StyleSheet.flatten(node.props?.style) as Record<string, unknown>

  if (style['backgroundColor'] == theme.ring) {
    return true
  }

  const children = node.children ?? []

  return children.some(function checkChild(child) {
    return hasRing(child)
  })
}

async function showsItsChildren() {
  const view = await render(
    <Skeleton entrance="none">
      <Text>Loading notes</Text>
    </Skeleton>,
  )

  expect(view.getByText('Loading notes')).toBeTruthy()
}

async function paintsAPlace() {
  const view = await render(<Skeleton entrance="none" />)
  const tree = view.toJSON() as unknown as RenderedNode

  expect(hasRing(tree)).toBe(true)
}

describe('Skeleton', function describeSkeleton() {
  test('shows its children', showsItsChildren)
  test('paints a placeholder plate', paintsAPlace)
})
