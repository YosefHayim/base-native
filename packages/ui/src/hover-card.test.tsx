import { render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import { HoverCard, HoverCardContent, HoverCardTrigger } from './hover-card'

async function showsTheContentWhenOpen() {
  const view = await render(
    <HoverCard open>
      <HoverCardTrigger>
        <Text>Account</Text>
      </HoverCardTrigger>
      <HoverCardContent>
        <Text>Signed in as Ada</Text>
      </HoverCardContent>
    </HoverCard>,
  )

  expect(view.getByText('Signed in as Ada')).toBeTruthy()
  expect(
    view.getByRole('button', { name: 'Account' }).props['accessibilityState']
      .expanded,
  ).toBe(true)
}

async function hidesTheContentWhenClosed() {
  const view = await render(
    <HoverCard open={false}>
      <HoverCardTrigger>
        <Text>Account</Text>
      </HoverCardTrigger>
      <HoverCardContent>
        <Text>Signed in as Ada</Text>
      </HoverCardContent>
    </HoverCard>,
  )

  expect(view.queryByText('Signed in as Ada')).toBeNull()
}

describe('HoverCard', function describeHoverCard() {
  test('shows the content when open', showsTheContentWhenOpen)
  test('hides the content when closed', hidesTheContentWhenClosed)
})
