import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/folded-paper.json'
import { FoldedPaperPreview } from '@/pages/folded-paper-preview'
import { FoldedPaperShowcase } from '@/pages/folded-paper-showcase'

const meta = {
  title: 'Folded paper',
  component: FoldedPaperShowcase,
} satisfies Meta<typeof FoldedPaperShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readPaper(canvasElement: HTMLElement): string {
  const paper = canvasElement.querySelector(
    '[role="button"] svg path:nth-of-type(2)',
  )

  return paper?.getAttribute('d') ?? ''
}

async function askAboutTheParty(step: PlayStep) {
  const { canvas, canvasElement, userEvent } = step
  const flatPaper = readPaper(canvasElement)

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseStart }),
  )

  await expect(
    await canvas.findByText(copy.showcaseListening),
  ).toBeInTheDocument()

  await waitFor(
    async function hearsTheFirstWords() {
      await expect(canvas.getByText('What do we')).toBeVisible()
    },
    { timeout: 4000 },
  )

  await expect(readPaper(canvasElement)).not.toBe(flatPaper)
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
  return <FoldedPaperPreview />
}

export const AsksAboutTheParty: Story = {
  play: askAboutTheParty,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopWithTheKeyboard,
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
