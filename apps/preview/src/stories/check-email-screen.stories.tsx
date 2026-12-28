import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { CheckEmailScreen } from 'touchmade/check-email-screen'

import copy from '@/copy/check-email-screen.json'

const meta: Meta<typeof CheckEmailScreen> = {
  title: 'Check email screen',
  component: CheckEmailScreen,
  args: {
    email: copy.email,
    mail: copy.mail,
    resendSeconds: 0,
    onBack: fn(),
    onChangeEmail: fn(),
    onOpenMail: fn(),
    onResend: fn(async function sendAgain() {}),
  },
}

export default meta

type Story = StoryObj<typeof CheckEmailScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const LONG_WAIT = { timeout: 4000 }

async function refuse() {
  return { message: copy.tooOften }
}

async function loseConnection() {
  throw new Error('No connection')
}

async function openMail({ args, canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Open my email' }))
  await expect(args.onOpenMail).toHaveBeenCalledTimes(1)
}

async function showWhichEmailToUse({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByText('Use the newer one')).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Send it again' }))

  await canvas.findByText('Use the newer one')
  await expect(canvas.getAllByText(copy.mail.sender)).toHaveLength(2)
  await expect(canvas.getAllByText(copy.mail.subject)).toHaveLength(1)
}

// The newest email takes the first place, and the older ones go down.
async function keepTheTitleInItsPlace({ canvas, userEvent }: PlayStep) {
  const title = canvas.getByRole('heading', { name: 'Check your email' })
  const titleTop = title.getBoundingClientRect().top
  const firstMail = canvas.getByText(copy.mail.subject)
  const firstMailTop = firstMail.getBoundingClientRect().top

  expect(titleTop).toBeGreaterThan(100)

  // Nobody presses before the first drawing is measured.
  await new Promise(function waitForTheFirstLayout(goOn) {
    setTimeout(goOn, 100)
  })

  for (const mailCount of [2, 3]) {
    await userEvent.click(canvas.getByRole('button', { name: 'Send it again' }))
    await waitFor(function showsEveryMail() {
      return expect(canvas.getAllByText(copy.mail.sender)).toHaveLength(
        mailCount,
      )
    })

    expect(title.getBoundingClientRect().top).toBeCloseTo(titleTop, 0)

    // It drops in, so it needs a moment to arrive.
    await waitFor(function standsFirst() {
      const newestMail = canvas.getByText(copy.mail.subject)

      return expect(newestMail.getBoundingClientRect().top).toBeCloseTo(
        firstMailTop,
        0,
      )
    }, LONG_WAIT)
  }
}

async function waitBeforeSendingAgain({ canvas }: PlayStep) {
  await expect(canvas.getByText('Send again in 0:01')).toBeVisible()
  await canvas.findByRole('button', { name: 'Send it again' }, LONG_WAIT)
}

async function sayWhyItWasRefused({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Send it again' }))
  await canvas.findAllByText(copy.tooOften)
  await expect(canvas.getAllByText(copy.mail.sender)).toHaveLength(1)
}

async function sayThereIsNoConnection({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Send it again' }))
  await canvas.findAllByText(
    'That didn’t go through. Check your connection and try again.',
  )
}

export const OpenMail: Story = { play: openMail }

export const SendAgain: Story = { play: showWhichEmailToUse }

export const ManyEmails: Story = {
  decorators: [
    function onAPhone(ShowStory) {
      return (
        <View style={looks.phone}>
          <ShowStory />
        </View>
      )
    },
  ],
  play: keepTheTitleInItsPlace,
}

export const CountsDown: Story = {
  args: { resendSeconds: 1 },
  play: waitBeforeSendingAgain,
}

export const Refused: Story = {
  args: { onResend: fn(refuse) },
  play: sayWhyItWasRefused,
}

export const NoConnection: Story = {
  args: { onResend: fn(loseConnection) },
  play: sayThereIsNoConnection,
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 844,
  },
})
