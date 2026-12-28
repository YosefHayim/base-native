import type { Meta, StoryObj } from '@storybook/react-native'
import { View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { SignUpScreen } from 'touchmade/sign-up-screen'

import copy from '@/copy/sign-up-screen.json'

const meta: Meta<typeof SignUpScreen> = {
  title: 'Sign up screen',
  component: SignUpScreen,
  args: { onSignUp: fn() },
}

export default meta

type Story = StoryObj<typeof SignUpScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const CREATE = { name: 'Create account' }
const NARROW_PHONE = { width: 360, height: 800 }

async function sayTaken(newAccount: { email: string }) {
  if (newAccount.email != copy.takenEmail) {
    return undefined
  }

  return { field: 'email', message: copy.taken }
}

async function loseConnection() {
  throw new Error('No connection')
}

async function waitForever() {
  await new Promise(function neverFinish() {})
}

async function fillEverything({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByLabelText('Name'), copy.name)
  await userEvent.type(canvas.getByLabelText('Email'), copy.email)
  await userEvent.type(canvas.getByLabelText('Password'), copy.password)
}

async function createWithTheReturnKey({ args, canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByLabelText('Name'), `${copy.name}{Enter}`)
  await expect(canvas.getByLabelText('Email')).toHaveFocus()

  await userEvent.keyboard(`${copy.email}{Enter}`)
  await expect(canvas.getByLabelText('Password')).toHaveFocus()

  await userEvent.keyboard(`${copy.password}{Enter}`)
  await expect(args.onSignUp).toHaveBeenCalledWith({
    name: copy.name,
    email: copy.email,
    password: copy.password,
  })
}

async function learnWhatIsMissing({ args, canvas, userEvent }: PlayStep) {
  const createButton = canvas.getByRole('button', CREATE)

  await userEvent.click(createButton)
  await expect(canvas.getByText(copy.nameMissing)).toBeVisible()
  await expect(canvas.getByLabelText('Name')).toHaveFocus()

  await userEvent.keyboard(copy.name)
  await expect(canvas.queryByText(copy.nameMissing)).toBeNull()

  await userEvent.type(canvas.getByLabelText('Email'), copy.email)
  await userEvent.type(canvas.getByLabelText('Password'), copy.shortPassword)
  await userEvent.click(createButton)
  await expect(canvas.getByText(copy.passwordWeak)).toBeVisible()
  await expect(canvas.getByLabelText('Password')).toHaveFocus()
  await expect(args.onSignUp).not.toHaveBeenCalled()
}

async function repairMistypedEmail({ canvas, userEvent }: PlayStep) {
  const emailField = canvas.getByLabelText('Email')

  await userEvent.type(emailField, copy.mistypedEmail)
  await expect(canvas.queryByText(copy.meantEmail)).toBeNull()

  const createButton = canvas.getByRole('button', CREATE)
  const topAtRest = createButton.getBoundingClientRect().top

  await userEvent.tab()
  await expect(await canvas.findByText(copy.meantEmail)).toBeVisible()
  await expect(createButton.getBoundingClientRect().top).toBe(topAtRest)

  await userEvent.click(canvas.getByText(copy.meantEmail))
  await expect(emailField).toHaveValue(copy.meantEmail)
  await expect(canvas.queryByText(copy.meantEmail)).toBeNull()
}

async function signUpWithATakenEmail({ canvas, userEvent }: PlayStep) {
  const emailField = canvas.getByLabelText('Email')

  await userEvent.type(canvas.getByLabelText('Name'), copy.name)
  await userEvent.type(emailField, copy.takenEmail)
  await userEvent.type(canvas.getByLabelText('Password'), copy.password)
  await userEvent.click(canvas.getByRole('button', CREATE))

  await expect(await canvas.findByText(copy.taken)).toBeVisible()
  await expect(emailField).toHaveFocus()
  await expect(canvas.getByLabelText('Password')).toHaveValue(copy.password)
}

async function loseTheConnection(playStep: PlayStep) {
  const { canvas, userEvent } = playStep

  await fillEverything(playStep)
  await userEvent.click(canvas.getByRole('button', CREATE))

  await expect(await canvas.findByText(copy.failed)).toBeVisible()
  await expect(canvas.getByLabelText('Email')).toHaveValue(copy.email)
}

// Somebody who presses again must not hit another button.
async function keepTheButtonInPlace(playStep: PlayStep) {
  const { canvas, userEvent } = playStep
  const createButton = canvas.getByRole('button', CREATE)
  const topAtRest = createButton.getBoundingClientRect().top

  await userEvent.click(createButton)
  await expect(canvas.getByText(copy.nameMissing)).toBeVisible()
  await expect(createButton.getBoundingClientRect().top).toBe(topAtRest)

  await userEvent.type(canvas.getByLabelText('Name'), copy.name)
  await userEvent.type(canvas.getByLabelText('Email'), copy.email)
  await userEvent.type(
    canvas.getByLabelText('Password'),
    `${copy.shortPassword}{Enter}`,
  )
  await expect(canvas.getByText(copy.passwordWeak)).toBeVisible()
  await expect(createButton.getBoundingClientRect().top).toBe(topAtRest)

  await userEvent.type(
    canvas.getByLabelText('Password'),
    `${copy.password}{Enter}`,
  )
  await expect(await canvas.findByText(copy.failed)).toBeVisible()
  await expect(createButton.getBoundingClientRect().top).toBe(topAtRest)
}

async function waitForTheAnswer(playStep: PlayStep) {
  const { canvas, userEvent } = playStep

  await fillEverything(playStep)
  await userEvent.click(canvas.getByRole('button', CREATE))
  await expect(canvas.getByRole('button', CREATE)).toBeDisabled()
}

export const TheReturnKeyWalksThrough: Story = {
  play: createWithTheReturnKey,
}

export const PressingEarlyExplains: Story = {
  play: learnWhatIsMissing,
}

export const AMistypedEmailIsRepaired: Story = {
  play: repairMistypedEmail,
}

export const ATakenEmail: Story = {
  args: { onSignUp: sayTaken },
  play: signUpWithATakenEmail,
}

export const NoConnection: Story = {
  args: { onSignUp: loseConnection },
  play: loseTheConnection,
}

export const ButtonStaysInPlace: Story = {
  args: { onSignUp: loseConnection },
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
  args: { onSignUp: waitForever },
  play: waitForTheAnswer,
}
