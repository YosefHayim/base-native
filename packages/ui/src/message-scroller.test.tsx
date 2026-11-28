import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from './message-scroller'

async function rendersTheMessagesInAScrollView() {
  const view = await render(
    <MessageScrollerProvider>
      <MessageScroller>
        <MessageScrollerViewport>
          <MessageScrollerContent>
            <MessageScrollerItem>
              <Text>Hello there</Text>
            </MessageScrollerItem>
          </MessageScrollerContent>
        </MessageScrollerViewport>
      </MessageScroller>
    </MessageScrollerProvider>,
  )
  const scrollViews = view.root?.queryAll(function findScrollView(node) {
    return node.type == 'RCTScrollView'
  })

  expect(view.getByText('Hello there')).toBeTruthy()
  expect(scrollViews).toHaveLength(1)
}

async function callsOnPressFromTheEndButton() {
  const onPress = vi.fn()
  const view = await render(
    <MessageScrollerProvider>
      <MessageScroller>
        <MessageScrollerButton onPress={onPress}>
          <Text>Down</Text>
        </MessageScrollerButton>
      </MessageScroller>
    </MessageScrollerProvider>,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(onPress).toHaveBeenCalledTimes(1)
}

describe('MessageScroller', function describeMessageScroller() {
  test('renders the messages in a scroll view', rendersTheMessagesInAScrollView)
  test('calls onPress from the end button', callsOnPressFromTheEndButton)
})
