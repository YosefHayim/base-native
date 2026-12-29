import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { StreamingText } from 'touchmade/streaming-text'

import copy from '@/copy/streaming-text.json'
import { StreamingTextShowcase } from '@/examples/ai/streaming-text-showcase'

const meta = {
  title: 'Streaming text',
  component: StreamingTextShowcase,
} satisfies Meta<typeof StreamingTextShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const firstWords = 'Because cold makes'
const lastWords = 'toast it straight from there.'
const patience = { timeout: 9000 }
const handleEnd = fn()

async function showAllAtOnce({ canvas, canvasElement, userEvent }: PlayStep) {
  await expect(canvasElement).toHaveTextContent(lastWords)

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAgain }),
  )
  await expect(canvasElement).not.toHaveTextContent(lastWords)

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseShowAll }),
  )
  await waitFor(async function hasWholeAnswer() {
    await expect(canvasElement).toHaveTextContent(lastWords)
  }, patience)
}

async function stopHalfway({ canvas, canvasElement, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAgain }),
  )
  await waitFor(async function hasFirstWords() {
    await expect(canvasElement).toHaveTextContent(firstWords)
  }, patience)

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseStop }))
  await waitFor(async function isOver() {
    await expect(
      canvas.getByRole('button', { name: copy.showcaseAgain }),
    ).toBeVisible()
  }, patience)
  await expect(canvasElement).not.toHaveTextContent(lastWords)
}

async function pressText({ canvas, canvasElement, userEvent }: PlayStep) {
  await waitFor(async function hasFirstWord() {
    await expect(canvasElement).toHaveTextContent('Because')
  }, patience)

  await userEvent.click(canvas.getByText('Because', { exact: false }))
  await expect(canvasElement).toHaveTextContent('pushes that water')
}

function showArrivingAnswer() {
  return (
    <StreamingText
      onFinish={handleEnd}
      status="streaming"
      text={copy.showcaseAnswer}
      wordsPerSecond={2}
    />
  )
}

export const AllAtOnce: Story = {
  play: showAllAtOnce,
}

export const StoppedHalfway: Story = {
  play: stopHalfway,
}

export const PressShowsWhatIsHere: Story = {
  render: showArrivingAnswer,
  play: pressText,
}
