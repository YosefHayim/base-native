import type { Decorator, Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { UnlockScreen } from 'touchmade/unlock-screen'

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

async function lockSoon() {
  return { message: LONG_WARNING }
}

// The warning is longer than the line it replaces.
async function keepTheNameInItsPlace(step: PlayStep) {
  const name = step.canvas.getByRole('heading')

  // Nobody presses before the first drawing is measured.
  await new Promise(function waitForTheFirstLayout(goOn) {
    setTimeout(goOn, 100)
  })

  const nameTop = name.getBoundingClientRect().top

  if (step.args.kind == 'pin') {
    await pressDigits(step, copy.otherPin)
  } else {
    await step.userEvent.click(
      step.canvas.getByRole('button', { name: 'Use Face ID' }),
    )
  }

  await step.canvas.findAllByText(LONG_WARNING)
  expect(nameTop).toBeGreaterThan(100)
  expect(name.getBoundingClientRect().top).toBeCloseTo(nameTop, 0)
}

const LONG_WARNING =
  'That isn’t right. After two more tries this app stays locked for one hour, and only your password opens it.'

const onAPhone: Decorator = function showOnAPhone(ShowStory) {
  return (
    <View style={looks.phone}>
      <ShowStory />
    </View>
  )
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 844,
  },
})

export const LongWarning: Story = {
  decorators: [onAPhone],
  args: { onUnlock: fn(lockSoon) },
  play: keepTheNameInItsPlace,
}

export const LongWarningForAFace: Story = {
  decorators: [onAPhone],
  args: { kind: 'face', asksAtOnce: false, onUnlock: fn(lockSoon) },
  play: keepTheNameInItsPlace,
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
