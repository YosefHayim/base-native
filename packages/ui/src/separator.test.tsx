import { render } from '@testing-library/react-native'
import { StyleSheet, Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import { ContentDivider, Separator } from './separator'

interface RenderedNode {
  props?: { style?: Parameters<typeof StyleSheet.flatten>[0] }
  children?: RenderedNode[] | null
}

function hasStyle(
  node: RenderedNode | null,
  key: string,
  value: unknown,
): boolean {
  if (node == null) {
    return false
  }

  const style = StyleSheet.flatten(node.props?.style) as Record<string, unknown>

  if (style[key] === value) {
    return true
  }

  const children = node.children ?? []

  return children.some(function checkChild(child): boolean {
    return hasStyle(child, key, value)
  })
}

async function showsTheHorizontalRule() {
  const view = await render(<Separator entrance="none" />)
  const tree = view.toJSON() as unknown as RenderedNode

  expect(hasStyle(tree, 'height', 1)).toBe(true)
}

async function showsTheVerticalRule() {
  const view = await render(
    <Separator entrance="none" orientation="vertical" />,
  )
  const tree = view.toJSON() as unknown as RenderedNode

  expect(hasStyle(tree, 'width', 1)).toBe(true)
}

async function showsTheDividedWords() {
  const view = await render(
    <ContentDivider kind="singleLine">
      <Text>Between us</Text>
    </ContentDivider>,
  )

  expect(view.getByText('Between us')).toBeTruthy()
}

describe('Separator', function describeSeparator() {
  test('renders a horizontal rule', showsTheHorizontalRule)
  test('renders a vertical rule', showsTheVerticalRule)
})

describe('ContentDivider', function describeContentDivider() {
  test('shows the words it divides', showsTheDividedWords)
})
