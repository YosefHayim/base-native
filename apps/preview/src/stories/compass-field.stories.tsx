import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/compass-field.json'
import { CompassFieldPreview } from '@/pages/compass-field-preview'
import { CompassFieldShowcase } from '@/pages/compass-field-showcase'

const meta = {
  title: 'Compass field',
  component: CompassFieldShowcase,
} satisfies Meta<typeof CompassFieldShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readNeedles(canvasElement: HTMLElement): string {
  const needles = canvasElement.querySelector('[role="button"] svg path')

  return needles?.getAttribute('d') ?? ''
}

async function askForTheWay({ canvas, canvasElement, userEvent }: PlayStep) {
  const needlesAtRest = readNeedles(canvasElement)

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseStart }),
  )

  await expect(
    await canvas.findByText(copy.showcaseListening),
  ).toBeInTheDocument()

  await waitFor(
    async function hearsTheFirstWords() {
      await expect(canvas.getByText('Which way is')).toBeVisible()
    },
    { timeout: 4000 },
  )

  await expect(readNeedles(canvasElement)).not.toBe(needlesAtRest)
}

async function stopWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')

  const stopButton = await canvas.findByRole('button', {
    name: copy.showcaseStop,
  })

  await expect(stopButton).toHaveFocus()
  await userEvent.keyboard('{Enter}')

  await expect(
    canvas.getByRole('button', { name: copy.showcaseStart }),
  ).toBeVisible()
  await expect(canvas.getByText(copy.showcaseHint)).toBeVisible()
}

async function listenAndRestByItself({ canvas, userEvent }: PlayStep) {
  const listeningCount = canvas.getAllByText('Listening', {
    selector: '[aria-live]',
  }).length

  await userEvent.click(canvas.getByRole('button', { name: 'Tap to talk' }))

  await expect(
    canvas.getAllByText('Listening', { selector: '[aria-live]' }),
  ).toHaveLength(listeningCount + 1)
  await expect(canvas.queryByRole('button', { name: 'Tap to talk' })).toBeNull()
}

function showPreview() {
  return <CompassFieldPreview />
}

export const AsksForTheWay: Story = {
  play: askForTheWay,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopWithTheKeyboard,
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
