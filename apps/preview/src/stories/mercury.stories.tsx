import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/mercury.json'
import { MercuryPreview } from '@/pages/mercury-preview'
import { MercuryShowcase } from '@/pages/mercury-showcase'

const meta = {
  title: 'Mercury',
  component: MercuryShowcase,
} satisfies Meta<typeof MercuryShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readMetal(canvasElement: HTMLElement): string {
  const outline = canvasElement.querySelector('[role="button"] svg g path')

  return outline?.getAttribute('d') ?? ''
}

async function askAboutTheBread({
  canvas,
  canvasElement,
  userEvent,
}: PlayStep) {
  const metalAtRest = readMetal(canvasElement)

  await expect(metalAtRest).not.toBe('')
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseStart }),
  )

  await expect(
    await canvas.findByText(copy.showcaseListening),
  ).toBeInTheDocument()

  await waitFor(
    async function hearsTheFirstWords() {
      await expect(canvas.getByText('My bread')).toBeVisible()
    },
    { timeout: 4000 },
  )

  await expect(readMetal(canvasElement)).not.toBe(metalAtRest)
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
  return <MercuryPreview />
}

export const AsksAboutTheBread: Story = {
  play: askAboutTheBread,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopWithTheKeyboard,
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
