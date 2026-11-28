import { render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import { Entrance } from './entrance'

async function rendersItsChildren() {
  const view = await render(
    <Entrance preset="rise">
      <Text>Ready</Text>
    </Entrance>,
  )

  expect(view.getByText('Ready')).toBeTruthy()
}

async function forwardsPointerEventsWhenStill() {
  const view = await render(
    <Entrance pointerEvents="none" preset="none">
      <Text>Ready</Text>
    </Entrance>,
  )
  const node = view.container.queryAll(isView)[0]

  expect(node.props.pointerEvents).toBe('none')
}

describe('Entrance', function describeEntrance() {
  test('renders its children', rendersItsChildren)
  test('forwards pointer events when still', forwardsPointerEventsWhenStill)
})

function isView(instance: { type: string }) {
  return instance.type == 'View'
}
