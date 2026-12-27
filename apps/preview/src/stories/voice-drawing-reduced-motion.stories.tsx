import type { Meta, StoryObj } from '@storybook/react-native'
import { OneLine } from 'base-native/one-line'
import { AccessibilityInfo } from 'react-native'
import { expect, spyOn, waitFor } from 'storybook/test'

const meta = {
  title: 'Voice drawing with reduced motion',
  component: OneLine,
  // The controls ask the phone only once, so this story has a file of its own.
  beforeEach() {
    spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  },
} satisfies Meta<typeof OneLine>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readLine(canvasElement: HTMLElement): string {
  const line = canvasElement.querySelector('[role="button"] svg path')

  return line?.getAttribute('d') ?? ''
}

function wait(milliseconds: number) {
  return new Promise(function endWait(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

async function changeWithoutMoving({
  canvas,
  canvasElement,
  userEvent,
}: PlayStep) {
  // The answer of the phone comes a moment after the first picture.
  await wait(200)

  const lineAtRest = readLine(canvasElement)

  await wait(300)
  await expect(readLine(canvasElement)).toBe(lineAtRest)

  await userEvent.click(canvas.getByRole('button', { name: 'Tap to talk' }))

  await waitFor(async function showsThatItListens() {
    await expect(readLine(canvasElement)).not.toBe(lineAtRest)
  })

  const lineWhileListening = readLine(canvasElement)

  await wait(300)
  await expect(readLine(canvasElement)).toBe(lineWhileListening)
}

async function keepSizeWhilePressed({
  canvas,
  canvasElement,
  userEvent,
}: PlayStep) {
  await wait(200)

  const button = canvas.getByRole('button', { name: 'Tap to talk' })

  function readDrawingWidth() {
    return canvasElement.querySelector('svg')?.getBoundingClientRect().width
  }

  const widthAtRest = readDrawingWidth()

  await userEvent.pointer({ keys: '[MouseLeft>]', target: button })
  await wait(300)
  await expect(readDrawingWidth()).toBe(widthAtRest)

  await userEvent.pointer({ keys: '[/MouseLeft]', target: button })
  await expect(await canvas.findByText('Listening')).toBeVisible()
}

export const KeepsItsSizeWhilePressed: Story = {
  play: keepSizeWhilePressed,
}

export const StandsStillInEveryState: Story = {
  args: { level: 0.7 },
  play: changeWithoutMoving,
}
