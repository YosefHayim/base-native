import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { EmailTemplate } from './email-template'

async function rendersTheWelcomeCopy() {
  const view = await render(
    <EmailTemplate
      actionLabel="Open app"
      greeting="Hello Ada"
      kind="welcome"
      line="Welcome aboard."
    />,
  )

  expect(view.getByText('Hello Ada')).toBeTruthy()
  expect(view.getByText('Welcome aboard.')).toBeTruthy()
  expect(view.getByRole('button', { name: 'Open app' })).toBeTruthy()
}

async function confirmsTheVerificationCode() {
  const view = await render(
    <EmailTemplate
      actionLabel="Verify code"
      code="123456"
      confirmation="Code confirmed"
      greeting="Hello Ada"
      kind="verification"
      line="Enter this code to continue."
    />,
  )

  expect(view.getByText('123456')).toBeTruthy()
  expect(view.queryByText('Code confirmed')).toBeNull()

  await fireEvent.press(view.getByRole('button', { name: 'Verify code' }))

  expect(view.getByText('Code confirmed')).toBeTruthy()
}

describe('EmailTemplate', function describeEmailTemplate() {
  test('renders the welcome copy', rendersTheWelcomeCopy)
  test('confirms the verification code', confirmsTheVerificationCode)
})
