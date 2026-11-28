import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { SignUp } from './sign-up'

const words = {
  accountStep: 'Account',
  appCaption: 'The desk app.',
  appleLabel: 'Sign up with Apple',
  chooseStepCaption: 'Choose a plan.',
  closeMenu: 'Close menu',
  confirmPasswordLabel: 'Confirm password',
  confirmPasswordPlaceholder: 'Repeat password',
  confirmation: 'Welcome to Harbor.',
  createLabel: 'Create account',
  currentCaption: 'Step one',
  currentStepLabel: 'Current step',
  desk: 'Desk',
  emailLabel: 'Email',
  emailPlaceholder: 'you@example.com',
  googleLabel: 'Sign up with Google',
  heading: 'Create your account',
  imageCaption: 'A quiet workspace.',
  invite: 'Invite',
  lead: 'Start with your details.',
  menu: 'Menu',
  mockupCaption: 'The desk preview.',
  nameLabel: 'Name',
  namePlaceholder: 'Your name',
  nextLabel: 'Next',
  openDesk: 'Open desk',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Choose a password',
  passwordStep: 'Password',
  passwordStepCaption: 'Choose a password.',
  people: 'People',
  plans: 'Plans',
  productName: 'Harbor',
  quote: 'A better desk.',
  quoteName: 'Mina North',
  quoteRole: 'Founder',
  workspaceStep: 'Workspace',
}

async function showsTheHeadingAndFields() {
  const view = await render(
    <SignUp entrance="none" layout="simple" words={words} />,
  )

  expect(view.getByText('Create your account')).toBeTruthy()
  expect(view.getByText('Start with your details.')).toBeTruthy()
  expect(view.getByPlaceholderText('Your name')).toBeTruthy()
}

async function confirmsTheNewAccount() {
  const view = await render(
    <SignUp entrance="none" layout="simple" words={words} />,
  )

  await fireEvent.changeText(view.getByPlaceholderText('Your name'), 'Mina')
  await fireEvent.changeText(
    view.getByPlaceholderText('you@example.com'),
    'mina@example.com',
  )
  await fireEvent.press(view.getByRole('button', { name: 'Create account' }))

  expect(view.getByText('Welcome to Harbor.')).toBeTruthy()
}

describe('SignUp', function describeSignUp() {
  test('shows the heading and fields', showsTheHeadingAndFields)
  test('confirms the new account', confirmsTheNewAccount)
})
