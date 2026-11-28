import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { CheckEmail, EnterCode, Success } from './verification'

async function showsTheSentMessage() {
  const view = await render(
    <CheckEmail
      entrance="none"
      heading="Check your email"
      resendLabel="Resend code"
      sentLine="We sent you a code."
    />,
  )

  expect(view.getByText('Check your email')).toBeTruthy()
  expect(view.getByText('We sent you a code.')).toBeTruthy()
  expect(view.getByRole('button', { name: 'Resend code' })).toBeTruthy()
}

async function confirmsTheEnteredCode() {
  const view = await render(
    <EnterCode
      code="123456"
      confirmedLine="Code confirmed."
      entrance="none"
      heading="Enter code"
      verifyLabel="Verify"
    />,
  )

  expect(view.queryByText('Code confirmed.')).toBeNull()

  await fireEvent.press(view.getByRole('button', { name: 'Verify' }))

  expect(view.getByText('Code confirmed.')).toBeTruthy()
}

async function showsTheSuccessScreen() {
  const view = await render(
    <Success
      continueLabel="Continue"
      entrance="none"
      heading="All set"
      verifiedLine="Your email is verified."
    />,
  )

  expect(view.getByText('All set')).toBeTruthy()
  expect(view.getByText('Your email is verified.')).toBeTruthy()
}

describe('Verification', function describeVerification() {
  test('shows the sent message', showsTheSentMessage)
  test('confirms the entered code', confirmsTheEnteredCode)
  test('shows the success screen', showsTheSuccessScreen)
})
