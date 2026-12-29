import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'

import copy from '@/copy/shutter-wheel.json'
import { ShutterWheelExamples } from '@/examples/dates-and-times/shutter-wheel-examples'
import { ShutterWheelShowcase } from '@/examples/dates-and-times/shutter-wheel-showcase'
import { wait } from '@/stories/steps/wait'

const meta = {
  title: 'Shutter wheel',
  component: ShutterWheelShowcase,
} satisfies Meta<typeof ShutterWheelShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const startWith25 = `${copy.showcase.start}, 25 min`

function readValue(wheel: HTMLElement) {
  return Number(wheel.getAttribute('aria-valuenow'))
}

// Turns the wheel at its top, where the pointer is, and rests before letting go.
async function turnAtTheTop(wheel: HTMLElement, distance: number) {
  const edges = wheel.getBoundingClientRect()
  const clientX = edges.left + edges.width / 2
  const clientY = edges.top + 20

  fireEvent.mouseDown(wheel, { buttons: 1, clientX, clientY })
  await wait(16)
  fireEvent.mouseMove(wheel, {
    buttons: 1,
    clientX: clientX + distance,
    clientY,
  })
  await wait(200)
  fireEvent.mouseUp(wheel, { clientX: clientX + distance, clientY })
}

async function setWithTheHand({ canvas }: PlayStep) {
  const wheel = canvas.getByRole('slider', { name: copy.showcase.label })

  await turnAtTheTop(wheel, -60)
  await waitFor(function expectMoreTime() {
    expect(readValue(wheel)).toBeGreaterThan(25)
  })

  const moreTime = readValue(wheel)

  await turnAtTheTop(wheel, 60)
  await waitFor(function expectLessTime() {
    expect(readValue(wheel)).toBeLessThan(moreTime)
  })
}

async function setAndStartWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const wheel = canvas.getByRole('slider', { name: copy.showcase.label })

  wheel.focus()
  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  await expect(wheel).toHaveAttribute('aria-valuetext', '35 min')

  await userEvent.keyboard('{End}{ArrowRight}')
  await expect(wheel).toHaveAttribute('aria-valuetext', '90 min')

  canvas.getByRole('button', { name: `${copy.showcase.start}, 90 min` }).focus()
  await userEvent.keyboard('{Enter}')
  await expect(await canvas.findByText(copy.showcase.runningHint)).toBeVisible()
  await expect(await canvas.findByText('89:59')).toBeVisible()
}

async function lockWhileItRuns({ canvas, userEvent }: PlayStep) {
  const wheel = canvas.getByRole('slider', { name: copy.showcase.label })

  await userEvent.click(canvas.getByRole('button', { name: startWith25 }))
  await canvas.findByRole('button', { name: copy.showcase.stop })

  await turnAtTheTop(wheel, -80)
  fireEvent.keyDown(wheel, { key: 'ArrowRight' })
  await expect(readValue(wheel)).toBe(25)
  await expect(wheel).toHaveAttribute('aria-disabled', 'true')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcase.stop }),
  )
  await expect(
    await canvas.findByRole('button', { name: startWith25 }),
  ).toBeVisible()
}

async function keepDisabledWheelStill({ canvas }: PlayStep) {
  const wheel = canvas.getByRole('slider', { name: copy.disabledLabel })

  wheel.scrollIntoView({ block: 'center' })
  await turnAtTheTop(wheel, -80)
  await expect(readValue(wheel)).toBe(40)
}

function showExamples() {
  return <ShutterWheelExamples />
}

export const SetWithTheHand: Story = { play: setWithTheHand }

export const SetAndStartedWithTheKeyboard: Story = {
  play: setAndStartWithTheKeyboard,
}

export const LockedWhileItRuns: Story = { play: lockWhileItRuns }

export const Disabled: Story = {
  render: showExamples,
  play: keepDisabledWheelStill,
}
