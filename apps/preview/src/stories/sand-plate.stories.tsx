import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/sand-plate.json'
import { SandPlatePreview } from '@/pages/sand-plate-preview'
import { SandPlateShowcase } from '@/pages/sand-plate-showcase'

const meta = {
  title: 'Sand plate',
  component: SandPlateShowcase,
} satisfies Meta<typeof SandPlateShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readSand(canvasElement: HTMLElement): string {
  const paths = canvasElement.querySelectorAll('[role="button"] svg path')
  const texts = Array.from(paths, function readText(path) {
    return path.getAttribute('d')
  })

  return texts.join('')
}

async function askForTheNote({ canvas, canvasElement, userEvent }: PlayStep) {
  const sandAtRest = readSand(canvasElement)

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseStart }),
  )

  await expect(
    await canvas.findByText(copy.showcaseListening),
  ).toBeInTheDocument()

  await waitFor(
    async function hearsTheFirstWords() {
      await expect(canvas.getByText('I tapped my')).toBeVisible()
    },
    { timeout: 4000 },
  )

  await expect(readSand(canvasElement)).not.toBe(sandAtRest)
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
  return <SandPlatePreview />
}

export const AsksForTheNote: Story = {
  play: askForTheNote,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopWithTheKeyboard,
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
