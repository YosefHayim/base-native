import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Bubble, BubbleContent, BubbleReactions } from './bubble'

async function showsTheMessageAndReactions() {
  const view = await render(
    <Bubble>
      <BubbleContent>Shipped today</BubbleContent>
      <BubbleReactions>2 likes</BubbleReactions>
    </Bubble>,
  )

  expect(view.getByText('Shipped today')).toBeTruthy()
  expect(view.getByText('2 likes')).toBeTruthy()
}

async function showsTheMessageInTheVariantColor() {
  const view = await render(
    <Bubble variant="destructive">
      <BubbleContent>Failed</BubbleContent>
    </Bubble>,
  )

  expect(view.getByText('Failed').props['style']).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ color: expect.any(String) }),
    ]),
  )
}

describe('Bubble', function describeBubble() {
  test('shows the message and reactions', showsTheMessageAndReactions)
  test(
    'shows the message in the variant color',
    showsTheMessageInTheVariantColor,
  )
})
