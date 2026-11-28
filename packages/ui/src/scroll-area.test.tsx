import { render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import { ScrollArea } from './scroll-area'

async function rendersTheChildren() {
  const view = await render(
    <ScrollArea>
      <Text>Row one</Text>
    </ScrollArea>,
  )

  expect(view.getByText('Row one')).toBeTruthy()
}

async function showsAVerticalBar() {
  const view = await render(<ScrollArea>{null}</ScrollArea>)
  const scrollViews = view.root?.queryAll(function findScrollView(node) {
    return node.type == 'RCTScrollView'
  })
  const bars = view.root?.queryAll(function findBar(node) {
    const styles = node.props['style']

    return (
      node.type == 'View' &&
      Array.isArray(styles) &&
      styles.some(function hasBarWidth(style: { width?: unknown }) {
        return style?.width == 10
      })
    )
  })

  expect(scrollViews).toHaveLength(1)
  expect(bars).toHaveLength(1)
}

describe('ScrollArea', function describeScrollArea() {
  test('renders the children', rendersTheChildren)
  test('shows a vertical bar', showsAVerticalBar)
})
