import type { Meta, StoryObj } from '@storybook/react-native'
import { UnlockScreen } from 'base-native/unlock-screen'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/unlock-screen.json'

const meta: Meta<typeof UnlockScreen> = {
  title: 'Unlock screen',
  component: UnlockScreen,
  args: {
    kind: 'pin',
    person: { name: copy.person },
    onNotMe: fn(),
    onUnlock: fn(checkPin),
    onUsePassword: fn(),
  },
}

export default meta

type Story = StoryObj<typeof UnlockScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function checkPin(pin: string) {
  if (pin == copy.rightPin) {
    return undefined
  }

  return { message: copy.wrongPin }
}

async function missFace() {
  return { message: copy.wrongFace }
}

async function seeFace() {}

async function loseConnection() {
  throw new Error('No connection')
}

async function pressDigits({ canvas, userEvent }: PlayStep, pin: string) {
  for (const digit of pin) {
    await userEvent.click(canvas.getByRole('button', { name: digit }))
  }
}

async function typeRightPin(step: PlayStep) {
  await pressDigits(step, copy.rightPin)

  await step.canvas.findAllByText('Unlocked')
  await expect(step.args.onUnlock).toHaveBeenCalledTimes(1)
  await expect(step.args.onUnlock).toHaveBeenCalledWith(copy.rightPin)
}

async function typeWrongPin(step: PlayStep) {
  await pressDigits(step, copy.otherPin)
  await step.canvas.findAllByText(copy.wrongPin)

  await pressDigits(step, copy.rightPin)
  await step.canvas.findAllByText('Unlocked')
}

async function openWithoutPress({ args, canvas }: PlayStep) {
  await canvas.findAllByText('Unlocked')
  await expect(args.onUnlock).toHaveBeenCalledTimes(1)
}

async function offerPasswordAfterMiss(step: PlayStep) {
  const { args, canvas, userEvent } = step

  await canvas.findAllByText(copy.wrongFace)
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
  await expect(args.onUnlock).toHaveBeenCalledTimes(2)

  await userEvent.click(
    await canvas.findByRole('button', { name: 'Use my password' }),
  )
  await expect(args.onUsePassword).toHaveBeenCalledTimes(1)
}

async function sayThereIsNoConnection(step: PlayStep) {
  await pressDigits(step, copy.rightPin)
  await step.canvas.findAllByText(
    'That didn’t go through. Check your connection and try again.',
  )
}

export const RightPin: Story = { play: typeRightPin }

export const WrongPin: Story = { play: typeWrongPin }

export const Face: Story = {
  args: { kind: 'face', onUnlock: fn(seeFace) },
  play: openWithoutPress,
}

export const FaceMissed: Story = {
  args: { kind: 'face', onUnlock: fn(missFace) },
  play: offerPasswordAfterMiss,
}

export const NoConnection: Story = {
  args: { onUnlock: fn(loseConnection) },
  play: sayThereIsNoConnection,
}
