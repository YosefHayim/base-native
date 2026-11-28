import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { InlineCta } from './inline-cta'

async function rendersTheActionLabels() {
  const view = await render(
    <InlineCta
      layout="actions"
      primaryLabel="Buy now"
      secondaryLabel="Learn more"
      supporting="Limited seats remain."
      title="Join the workshop"
    />,
  )

  expect(view.getByText('Join the workshop')).toBeTruthy()
  expect(view.getByRole('button', { name: 'Learn more' })).toBeTruthy()
  expect(view.getByRole('button', { name: 'Buy now' })).toBeTruthy()
}

async function submitsAnEmailAddress() {
  const view = await render(
    <InlineCta
      confirmation="You are on the list."
      fieldLabel="Email"
      layout="email"
      placeholder="you@example.com"
      submitLabel="Join"
      supporting="Get the weekly digest."
      title="Stay in the loop"
    />,
  )

  await fireEvent.changeText(
    view.getByPlaceholderText('you@example.com'),
    'ada@example.com',
  )
  await fireEvent.press(view.getByRole('button', { name: 'Join' }))

  expect(view.getByText('You are on the list.')).toBeTruthy()
}

describe('InlineCta', function describeInlineCta() {
  test('renders the action labels', rendersTheActionLabels)
  test('submits an email address', submitsAnEmailAddress)
})
