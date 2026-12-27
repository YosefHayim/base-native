import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'

import copy from '@/copy/forgot-password-screen.json'

const meta: Meta<typeof ForgotPasswordScreen> = {
  title: 'Forgot password screen',
  component: ForgotPasswordScreen,
  args: { onBack: fn(), onSend: fn(sendLink) },
}

export default meta

type Story = StoryObj<typeof ForgotPasswordScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function sendLink() {
  await wait(ANSWER_TIME)
}

async function refuseLink() {
  await wait(ANSWER_TIME)

  return { message: copy.tooManyTries }
}

async function loseConnection() {
  await wait(ANSWER_TIME)
  throw new Error('No connection')
}

async function askForLink({ args, canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByRole('textbox'), `${copy.email}{Enter}`)
  await expect(canvas.getByRole('button', { name: SEND })).toBeDisabled()

  await canvas.findByRole('heading', { name: 'Check your email' })
  await expect(args.onSend).toHaveBeenCalledTimes(1)
  await expect(args.onSend).toHaveBeenCalledWith({ email: copy.email })

  await userEvent.click(
    canvas.getByRole('button', { name: 'Use another email' }),
  )
  await expect(canvas.getByRole('textbox')).toHaveValue(copy.email)
}

async function repairMistypedEmail({ args, canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByRole('textbox'), copy.mistypedEmail)
  await userEvent.click(canvas.getByText(copy.meantEmail))
  await expect(canvas.queryByText(copy.meantEmail)).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: SEND }))
  await expect(args.onSend).toHaveBeenCalledWith({ email: copy.meantEmail })
}

async function sendTooEarly({ args, canvas, userEvent }: PlayStep) {
  const emailField = canvas.getByRole('textbox')
  const sendButton = canvas.getByRole('button', { name: SEND })

  await userEvent.click(sendButton)
  await expect(canvas.getByText('Type your email first')).toBeVisible()
  await expect(emailField).toHaveFocus()

  await userEvent.type(emailField, 'anna@')
  await expect(canvas.queryByText('Type your email first')).toBeNull()

  await userEvent.click(sendButton)
  await expect(
    canvas.getByText('This email isn’t complete, like name@example.com'),
  ).toBeVisible()
  await expect(args.onSend).not.toHaveBeenCalled()
}

async function showRefusal({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: SEND }))
  await canvas.findByText(copy.tooManyTries)
  await expect(canvas.getByRole('textbox')).toHaveValue(copy.email)
}

async function showLostConnection({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: SEND }))
  await canvas.findByText(NO_CONNECTION_WORDS)
  await expect(canvas.getByRole('textbox')).toHaveValue(copy.email)
}

const links = { sent: 0 }

async function sendTwoLinks() {
  if (links.sent == 2) {
    return refuseLink()
  }

  links.sent += 1

  return undefined
}

// The news stands under the title, once good and once bad.
async function keepTheTitleInItsPlace({ args, canvas, userEvent }: PlayStep) {
  links.sent = 0
  await userEvent.click(canvas.getByRole('button', { name: SEND }))

  const title = await canvas.findByRole('heading', { name: 'Check your email' })

  // Nobody presses before the first drawing is measured.
  await wait(100)

  const titleTop = title.getBoundingClientRect().top

  moveClock(HALF_A_MINUTE)
  await userEvent.click(
    await canvas.findByRole('button', { name: 'Send it again' }, LONG_WAIT),
  )
  await canvas.findByText('Sent once more')
  expect(title.getBoundingClientRect().top).toBeCloseTo(titleTop, 0)

  moveClock(2 * HALF_A_MINUTE)
  await userEvent.click(
    await canvas.findByRole('button', { name: 'Send it again' }, LONG_WAIT),
  )
  await canvas.findAllByText(copy.tooManyTries)
  moveClock(0)
  expect(args.onSend).toHaveBeenCalledTimes(3)
  expect(title.getBoundingClientRect().top).toBeCloseTo(titleTop, 0)
}

// By hand, because Storybook reads the clock itself for every call of a spy.
function moveClock(milliseconds: number) {
  Date.now = function readMovedClock() {
    const realTime = performance.timeOrigin + performance.now()

    return Math.round(realTime) + milliseconds
  }
}

const HALF_A_MINUTE = 31 * 1000
const LONG_WAIT = { timeout: 4000 }

function wait(milliseconds: number) {
  return new Promise(function startWaiting(finishWaiting) {
    setTimeout(finishWaiting, milliseconds)
  })
}

const SEND = 'Send the link'
const ANSWER_TIME = 200
const NO_CONNECTION_WORDS =
  'That didn’t go through. Check your connection and try again.'

export const AskForLink: Story = { play: askForLink }

export const SendAgainTwice: Story = {
  decorators: [
    function onAPhone(ShowStory) {
      return (
        <View style={looks.phone}>
          <ShowStory />
        </View>
      )
    },
  ],
  args: {
    defaultEmail: copy.email,
    onSend: fn(sendTwoLinks),
  },
  play: keepTheTitleInItsPlace,
}

export const MistypedEmail: Story = { play: repairMistypedEmail }

export const NotComplete: Story = { play: sendTooEarly }

export const Refused: Story = {
  args: { defaultEmail: copy.email, onSend: fn(refuseLink) },
  play: showRefusal,
}

export const NoConnection: Story = {
  args: { defaultEmail: copy.email, onSend: fn(loseConnection) },
  play: showLostConnection,
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 844,
  },
})
