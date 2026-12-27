import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/one-line.json'
import { OneLinePreview } from '@/pages/one-line-preview'
import { OneLineShowcase } from '@/pages/one-line-showcase'

const meta = {
  title: 'One line',
  component: OneLineShowcase,
} satisfies Meta<typeof OneLineShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readLine(canvasElement: HTMLElement): string {
  const line = canvasElement.querySelector('[role="button"] svg path')

  return line?.getAttribute('d') ?? ''
}

async function writeTheCard({ canvas, canvasElement, userEvent }: PlayStep) {
  const lineAtRest = readLine(canvasElement)

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseStart }),
  )

  await expect(
    await canvas.findByText(copy.showcaseListening),
  ).toBeInTheDocument()

  await waitFor(
    async function hearsTheFirstWords() {
      await expect(canvas.getByText('Thank Miriam')).toBeVisible()
    },
    { timeout: 4000 },
  )

  await expect(readLine(canvasElement)).not.toBe(lineAtRest)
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
  return <OneLinePreview />
}

export const WritesTheCard: Story = {
  play: writeTheCard,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopWithTheKeyboard,
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
