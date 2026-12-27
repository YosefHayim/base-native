import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/eclipse.json'
import { EclipsePreview } from '@/pages/eclipse-preview'
import { EclipseShowcase } from '@/pages/eclipse-showcase'

const meta = {
  title: 'Eclipse',
  component: EclipseShowcase,
} satisfies Meta<typeof EclipseShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readRays(canvasElement: HTMLElement): string {
  const rays = canvasElement.querySelector('[role="button"] svg path')

  return rays?.getAttribute('d') ?? ''
}

async function askAboutTheSky({ canvas, canvasElement, userEvent }: PlayStep) {
  const raysAtRest = readRays(canvasElement)

  await expect(raysAtRest).not.toBe('')
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseStart }),
  )

  await expect(
    await canvas.findByText(copy.showcaseListening),
  ).toBeInTheDocument()

  await waitFor(
    async function hearsTheFirstWords() {
      await expect(canvas.getByText('When does')).toBeVisible()
    },
    { timeout: 4000 },
  )

  await expect(readRays(canvasElement)).not.toBe(raysAtRest)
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
  return <EclipsePreview />
}

export const AsksAboutTheSky: Story = {
  play: askAboutTheSky,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopWithTheKeyboard,
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
