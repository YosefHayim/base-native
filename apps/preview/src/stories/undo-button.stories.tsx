import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { UndoButton } from 'base-native/undo-button'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/undo-button.json'
import { UndoButtonPreview } from '@/pages/undo-button-preview'
import { UndoButtonShowcase } from '@/pages/undo-button-showcase'

const meta = {
  title: 'Undo button',
  component: UndoButtonShowcase,
} satisfies Meta<typeof UndoButtonShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function sendInvoice({ canvas, userEvent }: PlayStep) {
  const sendButton = canvas.getByRole('button', { name: copy.showcase.send })

  await userEvent.click(sendButton)
  await expect(sendButton).toHaveAccessibleName(copy.undo)
  await expect(canvas.getByText(copy.showcase.sendingLine)).toBeVisible()
  await expect(canvas.getByText('5 seconds to undo')).toBeInTheDocument()

  await canvas.findByText(copy.showcase.sentLine, {}, LONG_WAIT)
  await expect(sendButton).toHaveAccessibleName(copy.showcase.sent)
}

async function takeInvoiceBack({ canvas, userEvent }: PlayStep) {
  const sendButton = canvas.getByRole('button', { name: copy.showcase.send })

  sendButton.focus()
  await userEvent.keyboard('{Enter}')
  await wait(DOUBLE_CLICK_IS_OVER)
  await userEvent.keyboard('{Enter}')

  await expect(sendButton).toHaveAccessibleName(copy.showcase.send)
  await expect(sendButton).toHaveFocus()

  await wait(INVOICE_WOULD_BE_SENT)
  await expect(canvas.getByText(copy.showcase.draftLine)).toBeVisible()
}

async function keepAfterDoubleClick({ canvas, userEvent }: PlayStep) {
  const sendButton = canvas.getByRole('button', { name: copy.showcase.send })

  await userEvent.dblClick(sendButton)
  await expect(sendButton).toHaveAccessibleName(copy.undo)
}

async function editWhileSending({ canvas, userEvent }: PlayStep) {
  const sendButton = canvas.getByRole('button', { name: copy.messageSend })
  const message = canvas.getByRole('textbox', { name: copy.messageLabel })

  await userEvent.click(sendButton)
  await expect(sendButton).toHaveAccessibleName(copy.undo)
  await expect(canvas.getByText('5 seconds to undo')).toBeInTheDocument()

  await userEvent.type(message, '!')
  await expect(sendButton).toHaveAccessibleName(copy.messageSend)
  await expect(canvas.queryByText('5 seconds to undo')).toBeNull()
}

async function runOnceAndIgnoreLatePress({ canvas, userEvent }: PlayStep) {
  const deleteButton = canvas.getByRole('button', { name: copy.deleteLabel })

  await userEvent.click(deleteButton)
  await canvas.findByText('Deleted 1 times', {}, LONG_WAIT)

  await userEvent.click(deleteButton)
  await expect(deleteButton).toHaveAccessibleName(copy.deleteDone)

  await canvas.findByRole('button', { name: copy.deleteLabel }, LONG_WAIT)
  await expect(canvas.getByText('Deleted 1 times')).toBeVisible()
}

async function leaveWhileCounting({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.deleteLabel }))
  await userEvent.click(canvas.getByRole('button', { name: 'Leave' }))

  await wait(DELETE_WOULD_BE_DONE)
  await expect(canvas.getByText('Deleted 0 times')).toBeVisible()
}

function PhotoScreen() {
  const [deletedCount, setDeletedCount] = useState(0)
  const [isOpen, setIsOpen] = useState(true)

  function countDelete() {
    setDeletedCount(function addOne(countBefore) {
      return countBefore + 1
    })
  }

  function leave() {
    setIsOpen(false)
  }

  return (
    <View>
      <Text>{`Deleted ${deletedCount} times`}</Text>

      {isOpen && (
        <UndoButton
          doneLabel={copy.deleteDone}
          label={copy.deleteLabel}
          onCommit={countDelete}
          seconds={1}
        />
      )}

      <Button entrance="none" label="Leave" onPress={leave} />
    </View>
  )
}

function showPhotoScreen() {
  return <PhotoScreen />
}

function showExamples() {
  return <UndoButtonPreview />
}

function wait(milliseconds: number) {
  return new Promise(function startWaiting(finishWaiting) {
    setTimeout(finishWaiting, milliseconds)
  })
}

const LONG_WAIT = { timeout: 8000 }
const DOUBLE_CLICK_IS_OVER = 500
const INVOICE_WOULD_BE_SENT = 5200
const DELETE_WOULD_BE_DONE = 1400

export const SendInvoice: Story = { play: sendInvoice }

export const TakeInvoiceBack: Story = { play: takeInvoiceBack }

export const DoubleClickIsNotAnUndo: Story = { play: keepAfterDoubleClick }

export const AppTakesItBack: Story = {
  render: showExamples,
  play: editWhileSending,
}

export const RunsOnce: Story = {
  render: showPhotoScreen,
  play: runOnceAndIgnoreLatePress,
}

export const LeavingTheScreenCancels: Story = {
  render: showPhotoScreen,
  play: leaveWhileCounting,
}
