import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { ForgotPassword } from './forgot-password'

type Labels = Parameters<typeof ForgotPassword>[0]['labels']

async function confirmsTheSentLink() {
  const view = await render(<ForgotPassword labels={labels} step="askEmail" />)

  expect(view.getByText('Reset your password')).toBeTruthy()
  expect(view.queryByText('Check your inbox')).toBeNull()

  await fireEvent.press(view.getByRole('button', { name: 'Send link' }))

  expect(view.getByText('Check your inbox')).toBeTruthy()
}

async function rendersTheInboxStep() {
  const view = await render(
    <ForgotPassword labels={labels} step="checkInbox" />,
  )

  expect(view.getByText('Check your inbox')).toBeTruthy()
  expect(view.getByRole('button', { name: 'Resend link' })).toBeTruthy()
}

describe('ForgotPassword', function describeForgotPassword() {
  test('confirms the sent link', confirmsTheSentLink)
  test('renders the inbox step', rendersTheInboxStep)
})

const labels: Labels = {
  askTitle: 'Reset your password',
  askDescription: 'Enter your email to continue.',
  emailLabel: 'Email',
  emailPlaceholder: 'you@example.com',
  sendLabel: 'Send link',
  sentLine: 'Check your inbox',
  inboxTitle: 'Check your inbox',
  inboxLine: 'We sent a reset link.',
  resendLabel: 'Resend link',
  setTitle: 'Choose a password',
  setDescription: 'Use at least eight characters.',
  passwordLabel: 'Password',
  passwordPlaceholder: 'New password',
  confirmLabel: 'Confirm password',
  confirmPlaceholder: 'Repeat password',
  saveLabel: 'Save password',
  savedTitle: 'Password updated',
  savedLine: 'You can sign in now.',
  continueLabel: 'Continue',
  backLabel: 'Back',
}
