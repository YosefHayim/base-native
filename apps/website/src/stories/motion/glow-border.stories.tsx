import type { Meta, StoryObj } from '@storybook/react-native'
import { Text } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { GlowBorder } from 'touchmade/glow-border'

import copy from '@/copy/glow-border.json'
import { GlowBorderExamples } from '@/examples/motion/glow-border-examples'
import { GlowBorderShowcase } from '@/examples/motion/glow-border-showcase'

const meta = {
  title: 'Glow border',
  component: GlowBorderShowcase,
} satisfies Meta<typeof GlowBorderShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function changeQuestionWhileItWorks({
  canvas,
  canvasElement,
  userEvent,
}: PlayStep) {
  const field = canvas.getByRole('textbox', { name: copy.showcaseField })

  await expect(countLights(canvasElement)).toBe(0)

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseAsk }))
  await expect(canvas.getByText(copy.showcaseLooking)).toBeVisible()
  await waitFor(async function waitForLight() {
    await expect(countLights(canvasElement)).toBe(1)
  })

  await userEvent.type(field, ' And the deposit?')
  await expect(field).toHaveValue(`${copy.showcaseQuestion} And the deposit?`)
}

async function stopTheWork({ canvas, canvasElement, userEvent }: PlayStep) {
  await waitFor(async function waitForLights() {
    await expect(countLights(canvasElement)).toBe(5)
  })

  await userEvent.click(canvas.getByRole('button', { name: copy.workingStop }))
  await expect(canvas.getByText(copy.workingDone)).toBeVisible()

  await waitFor(
    async function waitForDark() {
      await expect(countLights(canvasElement)).toBe(4)
    },
    { timeout: 3000 },
  )
}

async function lightUpOnce({ canvas, canvasElement, userEvent }: PlayStep) {
  await waitFor(async function waitForLights() {
    await expect(countLights(canvasElement)).toBe(5)
  })

  await userEvent.click(canvas.getByRole('button', { name: copy.onceSave }))

  await expect(canvas.getByText(copy.onceNewAddress)).toBeVisible()
  await expect(countLights(canvasElement)).toBe(6)
}

// Every light is one drawing of many dashes.
function countLights(canvasElement: HTMLElement): number {
  const drawings = Array.from(canvasElement.querySelectorAll('svg'))

  const lights = drawings.filter(function hasDashes(drawing) {
    return drawing.querySelector('[stroke-dasharray]') != null
  })

  return lights.length
}

function showPreview() {
  return <GlowBorderExamples />
}

export const StillUsable: Story = {
  play: changeQuestionWhileItWorks,
}

export const WorkStopped: Story = {
  render: showPreview,
  play: stopTheWork,
}

export const Once: Story = {
  render: showPreview,
  play: lightUpOnce,
}

const handleRoundIsOver = fn()

function showOneRound() {
  return (
    <GlowBorder active once onFinish={handleRoundIsOver}>
      <Text>{copy.showcaseQuestion}</Text>
    </GlowBorder>
  )
}

async function waitForTheRound() {
  handleRoundIsOver.mockClear()

  await waitFor(
    async function roundIsOver() {
      await expect(handleRoundIsOver).toHaveBeenCalledOnce()
    },
    { timeout: 12000 },
  )
}

export const TellsTheAppAfterOneRound: Story = {
  render: showOneRound,
  play: waitForTheRound,
}
