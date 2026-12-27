import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import {
  type CommentChange,
  CommentThread,
  type ThreadComment,
} from 'base-native/comment-thread'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, fn, waitFor, within } from 'storybook/test'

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

const noa = { id: 'noa', name: 'Noa Peretz' }
const omer = { id: 'omer', name: 'Omer Levi' }

const datePair: readonly ThreadComment[] = [
  { id: 'question', author: omer, text: 'Which date?', timeLabel: '09:12' },
  { id: 'answer', author: noa, text: 'The 21st.', timeLabel: '09:14' },
]

const followComments = fn<(ids: string, change: string) => void>()

// Its own thread, which can be resolved, filtered and left from outside.
function LeavableThread() {
  const [comments, setComments] = useState(datePair)
  const [isThere, setIsThere] = useState(true)
  const [isResolved, setIsResolved] = useState(false)
  const [isFiltered, setIsFiltered] = useState(false)

  function keepComments(
    nextComments: readonly ThreadComment[],
    change: CommentChange,
  ) {
    const nextIds = nextComments.map(function readId({ id }) {
      return id
    })

    followComments(nextIds.join(' '), `${change.type} ${change.comment.id}`)
    setComments(nextComments)
  }

  function leaveScreen() {
    setIsThere(false)
  }

  function resolveOutside() {
    setIsResolved(true)
  }

  function showOnlyOmer() {
    setIsFiltered(true)
  }

  function addThreeAnswers() {
    setComments([
      ...comments,
      { id: 'one', author: omer, text: 'One', timeLabel: '09:15' },
      { id: 'two', author: omer, text: 'Two', timeLabel: '09:16' },
      { id: 'three', author: omer, text: 'Three', timeLabel: '09:17' },
    ])
  }

  const shownComments = comments.filter(function isShown({ author }) {
    return isFiltered == false || author.id == omer.id
  })

  return (
    <View>
      <Button label="Leave the screen" onPress={leaveScreen} />
      <Button label="Resolve outside" onPress={resolveOutside} />
      <Button label="Only Omer" onPress={showOnlyOmer} />
      <Button label="Three answers come" onPress={addThreeAnswers} />

      {isThere && (
        <CommentThread
          comments={shownComments}
          onCommentsChange={keepComments}
          onResolvedChange={setIsResolved}
          resolved={isResolved}
          user={noa}
        />
      )}
    </View>
  )
}

function showLeavableThread() {
  followComments.mockClear()

  return <LeavableThread />
}

function deleteThenPress(buttonName: string, commentsLeft: string) {
  return async function deleteThenHideTheRow({ canvas, userEvent }: PlayStep) {
    followComments.mockClear()
    await userEvent.click(canvas.getByRole('button', { name: 'Delete' }))
    await expect(followComments).not.toHaveBeenCalled()

    await userEvent.click(canvas.getByRole('button', { name: buttonName }))

    await waitFor(function isDeleted() {
      expect(followComments).toHaveBeenCalledWith(commentsLeft, 'delete answer')
    })
    await expect(followComments).toHaveBeenCalledTimes(1)
  }
}

async function deleteThenSendAndResolve({ canvas, userEvent }: PlayStep) {
  followComments.mockClear()
  await userEvent.click(canvas.getByRole('button', { name: 'Delete' }))
  await userEvent.type(canvas.getByRole('textbox'), 'The 22nd.')
  await userEvent.click(
    canvas.getByRole('button', { name: 'Send and resolve' }),
  )

  await waitFor(function areBothKept() {
    expect(followComments).toHaveBeenCalledTimes(2)
  })
  await userEvent.click(canvas.getByRole('button', { name: 'Reopen' }))
  await expect(await canvas.findByText('The 22nd.')).toBeVisible()
  await expect(canvas.queryByText('The 21st.')).toBeNull()
}

async function deleteAndWait({ canvas, userEvent }: PlayStep) {
  followComments.mockClear()
  await userEvent.click(canvas.getByRole('button', { name: 'Delete' }))
  // Presses somewhere else, because the time waits for somebody on the row.
  await userEvent.click(canvas.getByText('Which date?'))

  await waitFor(
    function isDeleted() {
      expect(followComments).toHaveBeenCalledWith('question', 'delete answer')
    },
    { timeout: 7000 },
  )
  await expect(followComments).toHaveBeenCalledTimes(1)
}

const twoOwnAnswers: readonly ThreadComment[] = [
  ...datePair,
  { id: 'second', author: noa, text: 'At noon.', timeLabel: '09:15' },
]

function showTwoOwnAnswers() {
  followComments.mockClear()

  return (
    <CommentThread
      defaultComments={twoOwnAnswers}
      onCommentsChange={function keepChange(_comments, { type, comment }) {
        followComments(type, comment.id)
      }}
      user={noa}
    />
  )
}

function wait(milliseconds: number) {
  return new Promise(function waitForIt(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

async function stayOnUndoThenPressTooLate({ canvas, userEvent }: PlayStep) {
  const [firstDelete] = canvas.getAllByRole('button', { name: 'Delete' })

  if (firstDelete == null) {
    throw new Error('Noa has no comment to delete')
  }

  // The keyboard goes on where the pressed button was.
  firstDelete.focus()
  await userEvent.keyboard('{Enter}')

  const undoButton = canvas.getByRole('button', { name: 'Undo' })

  await expect(undoButton).toHaveFocus()
  await userEvent.hover(undoButton)
  await wait(TIME_IS_OVER)
  await expect(followComments).not.toHaveBeenCalled()

  await userEvent.click(canvas.getByText('Which date?'))
  await waitFor(
    function isDeleted() {
      expect(followComments).toHaveBeenCalledExactlyOnceWith('delete', 'answer')
    },
    { timeout: 7000 },
  )

  const nextDelete = canvas.getByRole('button', { name: 'Delete' })

  await userEvent.click(nextDelete)
  await expect(canvas.queryByRole('button', { name: 'Undo' })).toBeNull()

  await wait(ROWS_ARE_STILL)
  await userEvent.click(nextDelete)
  await expect(canvas.getByRole('button', { name: 'Undo' })).toBeVisible()
}

const TIME_IS_OVER = 5600
const ROWS_ARE_STILL = 800

export const NobodyDeletesTheNextOneByUndoing: Story = {
  render: showTwoOwnAnswers,
  play: stayOnUndoThenPressTooLate,
}

export const DeletionIsKeptWhenResolved: Story = {
  render: showLeavableThread,
  play: deleteThenPress('Resolve', 'question'),
}

export const DeletionIsKeptWhenResolvedOutside: Story = {
  render: showLeavableThread,
  play: deleteThenPress('Resolve outside', 'question'),
}

export const DeletionIsKeptWhenFiltered: Story = {
  render: showLeavableThread,
  play: deleteThenPress('Only Omer', 'question'),
}

export const DeletionIsKeptWhenFolded: Story = {
  render: showLeavableThread,
  play: deleteThenPress('Three answers come', 'question one two three'),
}

export const DeletionIsKeptWhenTheScreenIsLeft: Story = {
  render: showLeavableThread,
  play: deleteThenPress('Leave the screen', 'question'),
}

export const DeletionAndLastAnswerAreBothKept: Story = {
  render: showLeavableThread,
  play: deleteThenSendAndResolve,
}

export const DeletionHappensOnceAfterItsTime: Story = {
  render: showLeavableThread,
  play: deleteAndWait,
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
