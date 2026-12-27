import type { Meta, StoryObj } from '@storybook/react-native'
import { ProblemScreen } from 'base-native/problem-screen'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/problem-screen.json'

const meta = {
  title: 'Problem screen',
  component: ProblemScreen,
  args: {
    kind: 'offline',
  },
} satisfies Meta<typeof ProblemScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const LONGER_THAN_THE_FIRST_WAIT = { timeout: 8000 }

async function waitUntilItTriesByItself({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.getByText('Trying again in 5 seconds')).toBeVisible()
  await expect(args.onRetry).not.toHaveBeenCalled()

  await expect(
    await canvas.findByText(
      "You're back online",
      undefined,
      LONGER_THAN_THE_FIRST_WAIT,
    ),
  ).toBeVisible()
  await expect(args.onRetry).toHaveBeenCalledTimes(1)

  await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
  await expect(args.onDone).toHaveBeenCalledTimes(1)
}

async function tryWithoutAConnection({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
  await expect(await canvas.findByText('Still no connection')).toBeVisible()
  await expect(canvas.getByRole('button', { name: 'Try again' })).toBeEnabled()
}

async function checkWhetherItIsReady({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Check again' }))
  await expect(await canvas.findByText(copy.notReady)).toBeVisible()
}

async function goBackFromAMissingPage({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Go back' }))
  await expect(args.onGoBack).toHaveBeenCalledTimes(1)
}

async function openTheStore({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.queryByRole('button', { name: 'Not now' })).toBeNull()
  await userEvent.click(canvas.getByRole('button', { name: 'Update the app' }))
  await expect(args.onUpdate).toHaveBeenCalledTimes(1)
}

async function tellSupport({ canvas, userEvent, args }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: `Reference ${copy.reference}` }),
  ).toBeVisible()
  await userEvent.click(
    canvas.getByRole('button', { name: 'Tell us what happened' }),
  )
  await expect(args.onReport).toHaveBeenCalledTimes(1)
}

export const BackByItself: Story = {
  args: { onDone: fn(), onRetry: fn() },
  play: waitUntilItTriesByItself,
}

export const StillOffline: Story = {
  args: {
    onRetry: fn(async function loseConnection() {
      throw new Error('Network request failed')
    }),
  },
  play: tryWithoutAConnection,
}

export const Maintenance: Story = {
  args: {
    kind: 'maintenance',
    onRetry: fn(async function sayNotReady() {
      return { message: copy.notReady }
    }),
  },
  play: checkWhetherItIsReady,
}

export const NotFound: Story = {
  args: { kind: 'not-found', onGoBack: fn() },
  play: goBackFromAMissingPage,
}

export const OldVersion: Story = {
  args: { kind: 'update', onUpdate: fn() },
  play: openTheStore,
}

export const Broken: Story = {
  args: {
    kind: 'broken',
    reference: copy.reference,
    onGoBack: fn(),
    onReport: fn(),
    onRetry: fn(),
  },
  play: tellSupport,
}
