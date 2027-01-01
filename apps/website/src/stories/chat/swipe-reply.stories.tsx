import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'

import copy from '@/copy/swipe-reply.json'
import { SwipeReplyExamples } from '@/examples/chat/swipe-reply-examples'
import { SwipeReplyShowcase } from '@/examples/chat/swipe-reply-showcase'

const meta = {
  title: 'Swipe reply',
  component: SwipeReplyShowcase,
} satisfies Meta<typeof SwipeReplyShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const MESSAGE = 'Museum opens at ten on Saturday'

function pullToRight(message: HTMLElement, distance: number) {
  const { left, top } = message.getBoundingClientRect()
  const start = { clientX: left + 10, clientY: top + 10, buttons: 1 }

  fireEvent.mouseDown(message, start)

  for (const share of [0.3, 0.6, 1]) {
    const clientX = start.clientX + distance * share

    fireEvent.mouseMove(message, { ...start, clientX })
  }

  fireEvent.mouseUp(message, { ...start, clientX: start.clientX + distance })
}

async function pullAndAnswer({ canvas, userEvent }: PlayStep) {
  const message = canvas.getByText(MESSAGE)

  pullToRight(message, 120)

  await waitFor(function quoteIsThere() {
    return expect(canvas.getAllByText(MESSAGE)).toHaveLength(2)
  })

  await userEvent.type(canvas.getByRole('textbox'), 'Ten is perfect')
  await userEvent.click(canvas.getByRole('button', { name: 'Send' }))

  await expect(await canvas.findByText('Ten is perfect')).toBeInTheDocument()
}

async function pullTooLittle({ canvas }: PlayStep) {
  pullToRight(canvas.getByText(copy.startText), 40)

  await expect(canvas.getAllByText(copy.notAnswered)).toHaveLength(2)
}

async function answerByKeyboard({ canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', {
    name: `${copy.replyTo} ${copy.startText}`,
  })

  button.focus()
  await userEvent.keyboard('{Enter}')

  await expect(canvas.getByText(`${copy.answered} 1×`)).toBeVisible()
}

async function forgetTheAnswer({ canvas, userEvent }: PlayStep) {
  const cross = { name: 'Do not reply to this' }

  pullToRight(canvas.getByText(MESSAGE), 120)

  await userEvent.click(await canvas.findByRole('button', cross))

  // The quote stays drawn while it folds, and nobody can reach it any more.
  await waitFor(function quoteIsGone() {
    return expect(canvas.queryByRole('button', cross)).toBeNull()
  })
}

function showPreview() {
  return <SwipeReplyExamples />
}

export const PulledFarEnough: Story = {
  play: pullAndAnswer,
}

export const QuoteRemoved: Story = {
  play: forgetTheAnswer,
}

export const PulledTooLittle: Story = {
  render: showPreview,
  play: pullTooLittle,
}

export const ByKeyboard: Story = {
  render: showPreview,
  play: answerByKeyboard,
}
