import type { Meta, StoryObj } from '@storybook/react-native'
import { BreathPacer } from 'base-native/breath-pacer'
import { expect, fn, waitFor } from 'storybook/test'

import copy from '@/copy/breath-pacer.json'
import { BreathPacerPreview } from '@/pages/breath-pacer-preview'
import { BreathPacerShowcase } from '@/pages/breath-pacer-showcase'

const meta = {
  title: 'Breath pacer',
  component: BreathPacerShowcase,
} satisfies Meta<typeof BreathPacerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const shortPattern = { in: 1, out: 1 }
const longWait = { timeout: 8000 }

const tellRoundEnd = fn()
const tellFinish = fn()
const tellRunning = fn()

function showShortBreaths() {
  return (
    <BreathPacer
      onFinish={tellFinish}
      onRoundEnd={tellRoundEnd}
      onRunningChange={tellRunning}
      pattern={shortPattern}
      rounds={2}
    />
  )
}

function showStuckApp() {
  return (
    <BreathPacer
      onFinish={tellFinish}
      onRoundEnd={tellRoundEnd}
      pattern={shortPattern}
      rounds={1}
      running
    />
  )
}

function showQuiet() {
  return <BreathPacer defaultRunning quiet />
}

function showPreview() {
  return <BreathPacerPreview />
}

function forgetCalls() {
  tellRoundEnd.mockClear()
  tellFinish.mockClear()
  tellRunning.mockClear()
}

async function startAndPause({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText(copy.showcaseReady)).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseBegin }),
  )

  await expect(canvas.getByText('Round 1 of 4')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Pause' }))

  await expect(
    canvas.getByRole('button', { name: copy.showcaseGoOn }),
  ).toHaveFocus()
  await expect(canvas.getByText('Round 1 of 4')).toBeVisible()
}

async function breatheTwoRounds({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Start' }))
  await expect(canvas.getByRole('button', { name: 'Pause' })).toBeVisible()

  await waitFor(async function seeEnd() {
    await expect(tellFinish).toHaveBeenCalledTimes(1)
  }, longWait)

  await expect(tellRoundEnd.mock.calls).toEqual([[1], [2]])
  await expect(tellRunning.mock.calls).toEqual([[true], [false]])
  await expect(canvas.getByRole('button', { name: 'Start' })).toBeVisible()
}

async function stayFinished() {
  await waitFor(async function seeEnd() {
    await expect(tellFinish).toHaveBeenCalledTimes(1)
  }, longWait)

  await new Promise(function waitForAnotherRound(finish) {
    setTimeout(finish, 3400)
  })

  await expect(tellRoundEnd).toHaveBeenCalledTimes(1)
}

async function hearNothing({ canvas }: PlayStep) {
  await expect(canvas.getByRole('button', { name: 'Pause' })).toBeVisible()
  await expect(canvas.getAllByText('In')).toHaveLength(1)
}

async function useOwnButton({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.appStart }))
  await expect(canvas.getAllByText('In')).toHaveLength(2)

  await userEvent.click(canvas.getByRole('button', { name: copy.appPause }))
  await expect(canvas.getAllByText('In')).toHaveLength(1)
}

export const BeforeSleep: Story = {
  play: startAndPause,
}

export const EndsAfterItsRounds: Story = {
  beforeEach: forgetCalls,
  render: showShortBreaths,
  play: breatheTwoRounds,
}

export const DoesNotBeginAgain: Story = {
  beforeEach: forgetCalls,
  render: showStuckApp,
  play: stayFinished,
}

export const Quiet: Story = {
  render: showQuiet,
  play: hearNothing,
}

export const OwnButton: Story = {
  render: showPreview,
  play: useOwnButton,
}
