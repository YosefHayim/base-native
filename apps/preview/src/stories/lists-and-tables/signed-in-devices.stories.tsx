import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'
import { SignedInDevices } from 'touchmade/signed-in-devices'

import { SignedInDevicesExamples } from '@/examples/lists-and-tables/signed-in-devices-examples'
import {
  devicesNow,
  laptop,
  mysteryDevice,
  phone,
  tablet,
} from '@/examples/lists-and-tables/signed-in-devices-list'

const meta = {
  title: 'Signed-in devices',
  component: SignedInDevices,
  args: {
    devices: [phone, laptop, tablet],
    entrance: 'none',
    now: devicesNow,
    thisDeviceId: phone.id,
    onRetry: fn(),
    onSignOut: fn(),
    onSignOutOthers: fn(),
  },
} satisfies Meta<typeof SignedInDevices>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const FADED = { timeout: 3000 }

function listSignOutButtons({ canvas }: PlayStep) {
  return canvas.queryAllByRole('button', { name: 'Sign out' })
}

// The laptop was used last, so it is the first one after this device.
async function askAboutTheLaptop(step: PlayStep) {
  const { canvas, userEvent } = step
  const [laptopButton] = listSignOutButtons(step)

  if (laptopButton == null) {
    throw new Error('The laptop has no button')
  }

  await userEvent.click(laptopButton)
  await expect(
    (await canvas.findAllByText('Sign out MacBook Pro?')).length,
  ).toBeGreaterThan(0)
}

async function pressYes(step: PlayStep) {
  const { canvas, userEvent } = step

  // The old row fades out. Then the answer is the first button of this name.
  await waitFor(async function onlyTheAnswerIsLeft() {
    await expect(canvas.getByRole('button', { name: 'Cancel' })).toBeVisible()
    await expect(listSignOutButtons(step)).toHaveLength(2)
  }, FADED)

  const [yes] = listSignOutButtons(step)

  if (yes != null) {
    await userEvent.click(yes)
  }
}

async function signOutTheLaptop(step: PlayStep) {
  const { canvas, args } = step

  await expect(listSignOutButtons(step)).toHaveLength(2)
  await askAboutTheLaptop(step)
  await expect(args.onSignOut).not.toHaveBeenCalled()

  await pressYes(step)
  await expect(args.onSignOut).toHaveBeenCalledExactlyOnceWith(laptop.id)
  await expect(await canvas.findByText('Signed out')).toBeInTheDocument()
}

async function changeYourMind(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await askAboutTheLaptop(step)
  await waitFor(async function startsAtTheSafeAnswer() {
    await expect(canvas.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  }, FADED)
  await userEvent.keyboard('{Enter}')

  await waitFor(async function everyDeviceHasItsButtonAgain() {
    await expect(canvas.queryByRole('button', { name: 'Cancel' })).toBeNull()
    await expect(listSignOutButtons(step)).toHaveLength(2)
  }, FADED)
  await expect(args.onSignOut).not.toHaveBeenCalled()
}

async function failToSignOut(step: PlayStep) {
  const { canvas } = step

  await askAboutTheLaptop(step)
  await pressYes(step)

  await expect(
    await canvas.findByText(
      'It is not signed out yet. Check your connection and try again.',
    ),
  ).toBeVisible()
  await expect(canvas.queryByText('Signed out')).toBeNull()
}

async function signOutAllOthers(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await userEvent.click(
    canvas.getByRole('button', { name: 'Sign out all other devices' }),
  )
  await expect(
    (await canvas.findAllByText('Sign out 2 other devices?')).length,
  ).toBeGreaterThan(0)
  await expect(args.onSignOutOthers).not.toHaveBeenCalled()

  const answers = listSignOutButtons(step)

  // The last one stands under the list.
  await userEvent.click(answers.at(-1) ?? document.body)
  await expect(args.onSignOutOthers).toHaveBeenCalledOnce()
  await waitFor(async function bothAreOut() {
    await expect(canvas.getAllByText('Signed out')).toHaveLength(2)
  }, FADED)
  await waitFor(async function nothingIsLeftToPress() {
    await expect(canvas.queryByRole('button')).toBeNull()
  }, FADED)
}

async function warnWithoutThisDevice(step: PlayStep) {
  const { canvas } = step

  await expect(canvas.getByText(/We can't tell which of these/)).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: 'Sign out all other devices' }),
  ).toBeNull()
}

async function askAboutAllAndPressYes(step: PlayStep) {
  const { canvas, userEvent } = step

  await userEvent.click(
    canvas.getByRole('button', { name: 'Sign out all other devices' }),
  )
  await canvas.findAllByText('Sign out 2 other devices?')
  await userEvent.click(listSignOutButtons(step).at(-1) ?? document.body)
}

const SOME_ARE_LEFT = /Some devices may still be signed in/

async function failForAll(step: PlayStep) {
  const { canvas } = step

  await askAboutAllAndPressYes(step)
  // On the screen, and once more for a screen reader.
  await waitFor(async function theFailureIsWritten() {
    await expect(canvas.getAllByText(SOME_ARE_LEFT)).toHaveLength(2)
  }, FADED)
  await expect(canvas.queryByText('Signed out')).toBeNull()
  await expect(canvas.getByText('MacBook Pro')).toBeVisible()
}

// The server did sign them out, and only its answer was lost.
function LoadsAgainAfterAFailure() {
  const [devices, setDevices] = useState([phone, laptop, tablet])

  async function loseTheAnswer() {
    setDevices([phone])

    throw new Error('Network request failed')
  }

  return (
    <SignedInDevices
      devices={devices}
      entrance="none"
      now={devicesNow}
      thisDeviceId={phone.id}
      onSignOut={failOnce}
      onSignOutOthers={loseTheAnswer}
    />
  )
}

async function forgetTheOldFailure(step: PlayStep) {
  const { canvas } = step

  await askAboutAllAndPressYes(step)
  await expect(
    await canvas.findByText('You are not signed in anywhere else'),
  ).toBeVisible()
  // Only a screen reader heard it, at the moment of the failure.
  await expect(canvas.queryAllByText(SOME_ARE_LEFT)).toHaveLength(1)
}

async function keepBothFailures(step: PlayStep) {
  const { canvas, userEvent } = step
  const failure = /^It is not signed out yet/

  await askAboutTheLaptop(step)
  await pressYes(step)
  await canvas.findByText(failure)
  await waitFor(async function theLaptopHasItsButtonAgain() {
    await expect(canvas.queryByRole('button', { name: 'Cancel' })).toBeNull()
    await expect(listSignOutButtons(step)).toHaveLength(2)
  }, FADED)

  await userEvent.click(listSignOutButtons(step).at(-1) ?? document.body)
  await canvas.findAllByText('Sign out Galaxy Tab?')
  await waitFor(async function onlyTheAnswerIsLeft() {
    await expect(canvas.getByRole('button', { name: 'Cancel' })).toBeVisible()
    await expect(listSignOutButtons(step)).toHaveLength(2)
  }, FADED)
  await userEvent.click(listSignOutButtons(step).at(-1) ?? document.body)

  await waitFor(async function eachOneSaysSo() {
    await expect(canvas.getAllByText(failure)).toHaveLength(2)
  }, FADED)
}

async function startWithThisDevice({ canvas }: PlayStep) {
  const [firstRow] = canvas.getAllByRole('listitem')

  await expect(firstRow).toHaveTextContent('This device')
}

async function sayWhatIsUnknown({ canvas }: PlayStep) {
  await expect(canvas.getByText('Unknown place')).toBeVisible()
  await expect(canvas.getByText('Last active: unknown')).toBeVisible()
}

async function loadAgain({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
  await expect(args.onRetry).toHaveBeenCalledOnce()
}

async function failOnce() {
  throw new Error('Network request failed')
}

export const SignOutOne: Story = { play: signOutTheLaptop }

export const ChangedMind: Story = { play: changeYourMind }

export const FailedSignOut: Story = {
  args: { onSignOut: fn(failOnce) },
  play: failToSignOut,
}

export const SignOutOthers: Story = { play: signOutAllOthers }

export const FailedForAll: Story = {
  args: { onSignOutOthers: fn(failOnce) },
  play: failForAll,
}

export const LostAnswer: Story = {
  render: function showLostAnswer() {
    return <LoadsAgainAfterAFailure />
  },
  play: forgetTheOldFailure,
}

export const TwoFailures: Story = {
  args: { onSignOut: fn(failOnce) },
  play: keepBothFailures,
}

export const ThisDeviceFirst: Story = {
  args: { devices: [laptop, tablet, phone] },
  play: startWithThisDevice,
}

export const ThisDeviceUnknown: Story = {
  args: { thisDeviceId: null },
  play: warnWithoutThisDevice,
}

export const NothingKnown: Story = {
  args: { devices: [phone, mysteryDevice] },
  play: sayWhatIsUnknown,
}

export const FailedList: Story = {
  args: { devices: [], status: 'failed' },
  play: loadAgain,
}

export const EveryState: Story = {
  render: function showEveryState() {
    return <SignedInDevicesExamples />
  },
}
