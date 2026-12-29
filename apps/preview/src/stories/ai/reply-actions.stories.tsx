import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { ReplyActions } from 'touchmade/reply-actions'

import copy from '@/copy/reply-actions.json'
import { ReplyActionsShowcase } from '@/examples/ai/reply-actions-showcase'

const meta = {
  title: 'Reply actions',
  component: ReplyActionsShowcase,
} satisfies Meta<typeof ReplyActionsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const patience = { timeout: 8000 }
const handleCopy = fn()
const handleReasonPress = fn()
const handleVoteChange = fn()

async function askForAnotherAnswer({
  canvas,
  canvasElement,
  userEvent,
}: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
  await expect(canvas.queryByRole('button', { name: 'Try again' })).toBeNull()

  await waitFor(async function hasOtherAnswer() {
    await expect(canvasElement).toHaveTextContent('never under five minutes')
    await expect(
      canvas.getByRole('button', { name: 'Try again' }),
    ).toBeVisible()
  }, patience)
}

async function sayWhatWasWrong({ canvas, userEvent }: PlayStep) {
  handleReasonPress.mockClear()

  await expect(canvas.queryByRole('button', { name: 'Too long' })).toBeNull()
  await userEvent.click(canvas.getByRole('button', { name: 'Bad answer' }))
  await userEvent.click(await canvas.findByRole('button', { name: 'Too long' }))

  await expect(handleReasonPress).toHaveBeenCalledExactlyOnceWith('Too long')
  await expect(canvas.getByText('Thank you. That helps.')).toBeVisible()
}

async function takeVoteBack({ canvas, userEvent }: PlayStep) {
  handleVoteChange.mockClear()

  const goodThumb = canvas.getByRole('button', { name: 'Good answer' })

  await userEvent.click(goodThumb)
  await expect(goodThumb).toHaveAttribute('aria-pressed', 'true')

  await userEvent.click(goodThumb)
  await expect(goodThumb).toHaveAttribute('aria-pressed', 'false')
  await expect(handleVoteChange.mock.calls).toEqual([['good'], [null]])
}

async function changeMind({ canvas, userEvent }: PlayStep) {
  handleVoteChange.mockClear()

  const goodThumb = canvas.getByRole('button', { name: 'Good answer' })
  const badThumb = canvas.getByRole('button', { name: 'Bad answer' })

  await userEvent.click(goodThumb)
  await userEvent.click(badThumb)

  await expect(goodThumb).toHaveAttribute('aria-pressed', 'false')
  await expect(badThumb).toHaveAttribute('aria-pressed', 'true')
  await expect(handleVoteChange.mock.calls).toEqual([['good'], ['bad']])
}

async function copyAnswer({ canvas, userEvent }: PlayStep) {
  handleCopy.mockClear()

  await userEvent.click(canvas.getByRole('button', { name: 'Copy' }))
  await expect(
    await canvas.findByRole('button', { name: 'Copied' }),
  ).toBeVisible()
  await expect(handleCopy).toHaveBeenCalledExactlyOnceWith(copy.answerRest)

  await waitFor(async function offersCopyAgain() {
    await expect(canvas.getByRole('button', { name: 'Copy' })).toBeVisible()
    await expect(canvas.queryByRole('button', { name: 'Copied' })).toBeNull()
  }, patience)
}

function showActions() {
  return (
    <ReplyActions
      onCopy={handleCopy}
      onReasonPress={handleReasonPress}
      onVoteChange={handleVoteChange}
      text={copy.answerRest}
    />
  )
}

export const AnotherAnswer: Story = {
  play: askForAnotherAnswer,
}

export const BadWithReason: Story = {
  render: showActions,
  play: sayWhatWasWrong,
}

export const VoteTakenBack: Story = {
  render: showActions,
  play: takeVoteBack,
}

export const OneThumbAtATime: Story = {
  render: showActions,
  play: changeMind,
}

export const CopiedThenCopyAgain: Story = {
  render: showActions,
  play: copyAnswer,
}
