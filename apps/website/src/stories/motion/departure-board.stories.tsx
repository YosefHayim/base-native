import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor, within } from 'storybook/test'

import copy from '@/copy/departure-board.json'
import { DepartureBoardExamples } from '@/examples/motion/departure-board-examples'
import { DepartureBoardShowcase } from '@/examples/motion/departure-board-showcase'

const meta = {
  title: 'Departure board',
  component: DepartureBoardShowcase,
} satisfies Meta<typeof DepartureBoardShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// Each cell draws its letter twice: once in the upper half, once in the lower.
function writeFlaps(text: string) {
  const doubledLetters = Array.from(text).map(function doubleLetter(letter) {
    return `${letter}${letter}`
  })

  return doubledLetters.join('')
}

async function followTheUpdates({ canvas, userEvent }: PlayStep) {
  const lisboaRow = within(canvas.getAllByRole('listitem')[1] ?? document.body)

  await expect(
    lisboaRow.getByText('Time 14:52, To Lisboa, Platform 5, Delay +12'),
  ).toBeInTheDocument()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseNext }))

  await expect(
    lisboaRow.getByText('Time 14:52, To Lisboa, Platform 5, Delay +20'),
  ).toBeInTheDocument()
}

async function stopOnTheNewLetters({ canvas, userEvent }: PlayStep) {
  const firstRow = canvas.getAllByRole('listitem')[0]

  await expect(firstRow).toHaveTextContent(writeFlaps('AVEIRO'))

  const nextButton = canvas.getByRole('button', { name: copy.showcaseNext })

  await userEvent.click(nextButton)
  await userEvent.click(nextButton)

  await waitFor(
    async function hasStopped() {
      await expect(firstRow).toHaveTextContent(writeFlaps('LISBOA'))
    },
    { timeout: 6000 },
  )
}

async function readTheTimeFromTheLeft({ canvas }: PlayStep) {
  const board = canvas.getByRole('list', { name: copy.hebrewLabel })
  const firstRow = within(board).getAllByRole('listitem')[0]

  await expect(firstRow).toHaveTextContent(writeFlaps('18:04'))
  await expect(firstRow).toHaveTextContent(writeFlaps('חיפה'))
}

function showPreview() {
  return <DepartureBoardExamples />
}

export const RowsReadOutLoud: Story = {
  play: followTheUpdates,
}

export const LettersStopOnTheNewText: Story = {
  play: stopOnTheNewLetters,
}

export const HebrewBoard: Story = {
  render: showPreview,
  play: readTheTimeFromTheLeft,
}
