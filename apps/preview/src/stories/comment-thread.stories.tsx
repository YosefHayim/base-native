import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor, within } from 'storybook/test'

import copy from '@/copy/comment-thread.json'
import { CommentThreadPreview } from '@/pages/comment-thread-preview'
import { CommentThreadShowcase } from '@/pages/comment-thread-showcase'

const meta = {
  title: 'Comment thread',
  component: CommentThreadShowcase,
} satisfies Meta<typeof CommentThreadShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function showExamples() {
  return <CommentThreadPreview />
}

async function answerAndResolve({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: '2, The tall vase' }),
  )

  const field = canvas.getByRole('textbox')

  await userEvent.type(field, 'Two steps deeper now.')
  await userEvent.click(
    canvas.getByRole('button', { name: 'Send and resolve' }),
  )

  await waitFor(function isResolved() {
    expect(canvas.getByText('1 open')).toBeVisible()
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Reopen' }))
  await expect(await canvas.findByText('Two steps deeper now.')).toBeVisible()
}

async function keepHalfASentence({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByRole('textbox'), 'Maybe we')
  await userEvent.click(
    canvas.getByRole('button', { name: '2, The tall vase' }),
  )
  await userEvent.click(canvas.getByRole('button', { name: '1, The date' }))

  await expect(canvas.getByRole('textbox')).toHaveValue('Maybe we')
}

async function editOwnWords({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Edit' }))

  const field = canvas.getByRole('textbox', { name: 'Edit' })

  await userEvent.clear(field)
  await expect(canvas.getByRole('button', { name: 'Save' })).toBeDisabled()

  await userEvent.type(field, 'Both are right now.')
  await userEvent.click(canvas.getByRole('button', { name: 'Save' }))

  await expect(canvas.getByText('Both are right now.')).toBeVisible()
  await expect(canvas.getByText('Mon 10:02 · edited')).toBeVisible()
}

async function takeADeletionBack({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Delete' }))
  await expect(canvas.queryByText('Then the poster is right.')).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
  await expect(canvas.getByText('Then the poster is right.')).toBeVisible()
}

async function unfoldALongThread({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByText('Then 21?')).toBeNull()

  await userEvent.click(
    canvas.getByRole('button', { name: 'Show 3 earlier answers' }),
  )

  await expect(canvas.getByText('Then 21?')).toBeVisible()
}

async function sendAFailedOneAgain({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
  await expect(canvas.getByText('Sending')).toBeVisible()

  await waitFor(
    function isSent() {
      expect(canvas.queryByText('Sending')).toBeNull()
    },
    { timeout: 3000 },
  )
}

async function readAResolvedThread({ canvas, userEvent }: PlayStep) {
  const line = canvas.getByRole('button', {
    name: function endsWithNote(name) {
      return name.endsWith(copy.resolvedPreviewNote)
    },
  })

  await userEvent.click(line)
  await expect(line).toHaveAttribute('aria-expanded', 'true')
  await expect(canvas.getByText('Then 21?')).toBeVisible()
  await expect(within(line).getByText('Resolved')).toBeVisible()
}

export const AnswerThatResolves: Story = {
  play: answerAndResolve,
}

export const HalfASentenceIsKept: Story = {
  play: keepHalfASentence,
}

export const OwnWordsCanBeChanged: Story = {
  play: editOwnWords,
}

export const DeletionCanBeTakenBack: Story = {
  play: takeADeletionBack,
}

export const LongThreadUnfolds: Story = {
  render: showExamples,
  play: unfoldALongThread,
}

export const FailedCommentIsSentAgain: Story = {
  render: showExamples,
  play: sendAFailedOneAgain,
}

export const ResolvedThreadCanBeRead: Story = {
  render: showExamples,
  play: readAResolvedThread,
}
