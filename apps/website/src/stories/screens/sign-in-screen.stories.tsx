import type { Meta, StoryObj } from '@storybook/react-native'
import { View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { Card, CardContent } from 'touchmade/card'
import { SignInForm } from 'touchmade/sign-in-form'
import { SignInScreen } from 'touchmade/sign-in-screen'

import copy from '@/copy/sign-in-screen.json'
import { waitForever } from '@/stories/steps/wait'

const meta = {
  title: 'Sign in screen',
  component: SignInScreen,
  args: {
    onSignIn: fn(),
    onForgotPassword: fn(),
    onSignUp: fn(),
    ways: ['apple', 'google', 'passkey'],
    onSignInWith: fn(),
  },
} satisfies Meta<typeof SignInScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const NO_CONNECTION = "That didn't work. Check your connection"
const NARROW_PHONE = { width: 360, height: 800 }
const NARROW_CARD = { width: 320, padding: 8 }

async function signInWithReturn({ canvas, userEvent, args }: PlayStep) {
  await userEvent.type(canvas.getByLabelText('Email'), `${copy.email} {Enter}`)
  await expect(canvas.getByLabelText('Password')).toHaveFocus()

  await userEvent.type(
    canvas.getByLabelText('Password'),
    `${copy.rightPassword}{Enter}`,
  )
  await expect(args.onSignIn).toHaveBeenCalledExactlyOnceWith({
    email: copy.email,
    password: copy.rightPassword,
  })
}

async function pressWithNothingTyped({ canvas, userEvent, args }: PlayStep) {
  const email = canvas.getByLabelText('Email')
  const signIn = canvas.getByRole('button', { name: 'Sign in' })

  await userEvent.click(signIn)
  await expect(canvas.getByText('Type your email')).toBeVisible()
  await expect(email).toHaveFocus()

  await userEvent.type(email, copy.unfinishedEmail)
  await expect(canvas.queryByText('Type your email')).toBeNull()

  await userEvent.click(signIn)
  await expect(
    canvas.getByText('Check your email, it looks unfinished'),
  ).toBeVisible()
  await expect(args.onSignIn).not.toHaveBeenCalled()
}

async function typeAWrongPassword({ canvas, userEvent, args }: PlayStep) {
  const password = canvas.getByLabelText('Password')

  await userEvent.type(password, `${copy.wrongPassword}{Enter}`)
  await expect(await canvas.findByText(copy.problem)).toBeVisible()
  await expect(password).toHaveFocus()
  await expect(password).toHaveValue(copy.wrongPassword)

  await userEvent.click(
    canvas.getByRole('button', { name: `Reset it for ${copy.email}` }),
  )
  await expect(args.onForgotPassword).toHaveBeenCalledWith(copy.email)
}

// Somebody who presses again must not hit another button.
async function keepTheButtonInPlace({ canvas, userEvent }: PlayStep) {
  const signIn = canvas.getByRole('button', { name: 'Sign in' })
  const topAtRest = signIn.getBoundingClientRect().top

  await userEvent.click(signIn)
  await expect(canvas.getByText('Type your email')).toBeVisible()
  await expect(signIn.getBoundingClientRect().top).toBe(topAtRest)

  await userEvent.type(canvas.getByLabelText('Email'), copy.email)
  await userEvent.type(
    canvas.getByLabelText('Password'),
    `${copy.wrongPassword}{Enter}`,
  )
  await expect(await canvas.findByText(copy.problem)).toBeVisible()
  await expect(signIn.getBoundingClientRect().top).toBe(topAtRest)

  await userEvent.type(
    canvas.getByLabelText('Password'),
    `${copy.wrongPassword}{Enter}`,
  )
  await expect(await canvas.findByText(NO_CONNECTION)).toBeVisible()
  await expect(signIn.getBoundingClientRect().top).toBe(topAtRest)
}

async function pressTwiceWhileWaiting({ canvas, userEvent, args }: PlayStep) {
  const password = canvas.getByLabelText('Password')

  await userEvent.type(password, `${copy.rightPassword}{Enter}{Enter}`)
  await expect(args.onSignIn).toHaveBeenCalledTimes(1)
  await expect(canvas.getByRole('button', { name: 'Sign in' })).toBeDisabled()
}

async function loseTheConnection({ canvas, userEvent }: PlayStep) {
  const password = canvas.getByLabelText('Password')

  await userEvent.type(password, `${copy.rightPassword}{Enter}`)
  await expect(await canvas.findByText(NO_CONNECTION)).toBeVisible()
  await expect(password).toHaveValue(copy.rightPassword)
}

export const SigningIn: Story = {
  play: signInWithReturn,
}

export const NothingTyped: Story = {
  play: pressWithNothingTyped,
}

export const WrongPassword: Story = {
  args: {
    defaultEmail: copy.email,
    onSignIn: fn(async function refusePassword() {
      return { field: 'password', message: copy.problem }
    }),
  },
  play: typeAWrongPassword,
}

export const ButtonStaysInPlace: Story = {
  args: {
    onSignIn: fn(async function answerOnceThenLoseConnection({ password }) {
      if (password != copy.wrongPassword) {
        throw new Error('Network request failed')
      }

      return { field: 'password', message: copy.problem }
    }),
  },
  decorators: [
    function onAPhone(ShowStory) {
      return (
        <View style={NARROW_PHONE}>
          <ShowStory />
        </View>
      )
    },
  ],
  play: keepTheButtonInPlace,
}

export const Waiting: Story = {
  args: {
    defaultEmail: copy.email,
    onSignIn: fn(async function neverAnswer() {
      await waitForever()
    }),
  },
  play: pressTwiceWhileWaiting,
}

export const NoConnection: Story = {
  args: {
    defaultEmail: copy.email,
    onSignIn: fn(async function loseConnection() {
      throw new Error('Network request failed')
    }),
  },
  play: loseTheConnection,
}

export const FormAloneInACard: Story = {
  render: function showFormOnOwnPage({ onSignIn, onForgotPassword }) {
    return (
      <View style={NARROW_CARD}>
        <Card>
          <CardContent>
            <SignInForm
              onForgotPassword={onForgotPassword}
              onSignIn={onSignIn}
            />
          </CardContent>
        </Card>
      </View>
    )
  },
  play: signInWithReturn,
}

const EVERY_WAY = [
  'apple',
  'google',
  'passkey',
  'email-link',
  'phone',
  'github',
  'gitlab',
  'microsoft',
  'facebook',
  'linkedin',
  'discord',
  'slack',
  'spotify',
  'twitch',
  'tiktok',
  'x',
] as const

async function pressOneWay({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Continue with GitHub' }),
  )
  await expect(args.onSignInWith).toHaveBeenCalledExactlyOnceWith('github')
}

export const EveryWay: Story = {
  args: { ways: EVERY_WAY },
  play: pressOneWay,
}

async function seeThePasskeyFirst({ canvas }: PlayStep) {
  const passkey = canvas.getByRole('button', { name: 'Use a passkey' })
  const apple = canvas.getByRole('button', { name: 'Continue with Apple' })

  const passkeyTop = passkey.getBoundingClientRect().top
  const appleTop = apple.getBoundingClientRect().top

  await expect(passkeyTop).toBeLessThan(appleTop)
}

export const OrderOfTheList: Story = {
  args: { ways: ['passkey', 'apple'] },
  play: seeThePasskeyFirst,
}

async function seeNoOtherWay({ canvas }: PlayStep) {
  await expect(canvas.queryByText('or')).toBeNull()
}

export const NoWays: Story = {
  args: { ways: [] },
  play: seeNoOtherWay,
}

export const EmailOnly: Story = {
  render: function showEmailOnly({ onSignIn }) {
    return <SignInScreen onSignIn={onSignIn} />
  },
}
