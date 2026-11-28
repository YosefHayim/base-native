import { render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from './resizable'

async function rendersThePanelsAndGrip() {
  const view = await render(
    <ResizablePanelGroup>
      <ResizablePanel>
        <Text>Left</Text>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel>
        <Text>Right</Text>
      </ResizablePanel>
    </ResizablePanelGroup>,
  )
  const grips = view.root?.queryAll(function findCircle(node) {
    return node.type == 'Circle'
  })

  expect(view.getByText('Left')).toBeTruthy()
  expect(view.getByText('Right')).toBeTruthy()
  expect(grips).toHaveLength(6)
}

async function stacksPanelsForVerticalOrientation() {
  const view = await render(
    <ResizablePanelGroup orientation="vertical">
      <ResizablePanel>
        <Text>Top</Text>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel>
        <Text>Bottom</Text>
      </ResizablePanel>
    </ResizablePanelGroup>,
  )
  const groups = view.root?.queryAll(function findGroup(node) {
    const styles = node.props['style']

    return (
      node.type == 'View' &&
      Array.isArray(styles) &&
      styles.some(function isColumn(style: { flexDirection?: unknown }) {
        return style?.flexDirection == 'column'
      })
    )
  })

  expect(view.getByText('Top')).toBeTruthy()
  expect(view.getByText('Bottom')).toBeTruthy()
  expect(groups?.length).toBeGreaterThan(0)
}

describe('Resizable', function describeResizable() {
  test('renders the panels and grip', rendersThePanelsAndGrip)
  test(
    'stacks panels for vertical orientation',
    stacksPanelsForVerticalOrientation,
  )
})
