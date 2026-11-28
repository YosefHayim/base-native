import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import {
  Message,
  MessageContent,
  MessageFooter,
  MessageHeader,
  MessageReaction,
  MessageStatus,
} from './message'

async function rendersTheMessageDetails() {
  const view = await render(
    <Message align="end">
      <MessageHeader>Ada</MessageHeader>
      <MessageContent>
        <Text>Hello there</Text>
      </MessageContent>
      <MessageFooter>
        <MessageStatus label="Read" receipt="read" />
      </MessageFooter>
    </Message>,
  )

  expect(view.getByText('Ada')).toBeTruthy()
  expect(view.getByText('Hello there')).toBeTruthy()
  expect(view.getByText('Read')).toBeTruthy()
}

async function incrementsTheReactionCount() {
  const view = await render(
    <Message>
      <MessageReaction count={2} label="Like" />
    </Message>,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(view.getByText('Like')).toBeTruthy()
  expect(view.getByText('3')).toBeTruthy()
}

describe('Message', function describeMessage() {
  test('renders the message details', rendersTheMessageDetails)
  test('increments the reaction count', incrementsTheReactionCount)
})
