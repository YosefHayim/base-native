import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { LogIn } from './log-in'

type Screen = Parameters<typeof LogIn>[0]

async function rendersTheCardCopy() {
  const view = await render(<LogIn {...createScreen()} />)

  expect(view.getByText('Northstar')).toBeTruthy()
  expect(view.getByText('Welcome back')).toBeTruthy()
  expect(view.getByText('Email')).toBeTruthy()
  expect(view.getByText('Password')).toBeTruthy()
}

async function confirmsTheSubmitPress() {
  const view = await render(<LogIn {...createScreen()} />)

  expect(view.queryByText('Signed in')).toBeNull()

  await fireEvent.press(view.getByRole('button', { name: 'Sign in' }))

  expect(view.getByText('Signed in')).toBeTruthy()
}

describe('LogIn', function describeLogIn() {
  test('renders the card copy', rendersTheCardCopy)
  test('confirms the submit press', confirmsTheSubmitPress)
})

function createScreen(): Screen {
  return {
    closeMenuLabel: 'Close menu',
    confirmation: 'Signed in',
    currentCaption: 'Current section',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    heading: 'Welcome back',
    layout: 'card',
    links: [],
    menuLabel: 'Open menu',
    orEmail: 'or use email',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Your password',
    plateLine: 'Build something great.',
    primaryAction: 'Upgrade',
    productName: 'Northstar',
    secondaryAction: 'Docs',
    socialChoices: [],
    submitLabel: 'Sign in',
  }
}
