import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { type ChatFile, ChatInput } from 'touchmade/chat-input'

import copy from '@/copy/chat-input.json'
import { ChatInputShowcase } from '@/examples/chat/chat-input-showcase'

const NOTHING_SENT = 'Nothing sent'
const FIELD_NAME = { name: 'Message' }
const SEND_NAME = { name: 'Send' }
const STOP_NAME = { name: 'Stop' }

interface SmallChatProps {
  firstFiles: readonly ChatFile[]
}

function SmallChat({ firstFiles }: SmallChatProps) {
  const [files, setFiles] = useState(firstFiles)
  const [sentLine, setSentLine] = useState(NOTHING_SENT)
  const [isAnswering, setIsAnswering] = useState(false)

  function handleSend(text: string) {
    setSentLine(`Sent "${text}" with ${files.length} files`)
    setFiles([])
    setIsAnswering(true)
  }

  function handleStop() {
    setSentLine('Stopped')
    setIsAnswering(false)
  }

  function handleRemove(fileId: string) {
    const otherFiles = files.filter(function isOther(file) {
      return file.id != fileId
    })

    setFiles(otherFiles)
  }

  return (
    <View style={styles.chat}>
      <Text>{sentLine}</Text>
      <ChatInput
        busy={isAnswering}
        files={files}
        maxLines={3}
        onRemove={handleRemove}
        onSend={handleSend}
        onStop={handleStop}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  chat: {
    width: 360,
    gap: 16,
  },
})

const meta = {
  title: 'Chat input',
  component: SmallChat,
  args: {
    firstFiles: [],
  },
} satisfies Meta<typeof SmallChat>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function tryToSendNothing({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', FIELD_NAME)

  await expect(canvas.getByRole('button', SEND_NAME)).toBeDisabled()

  await userEvent.type(field, '   {Enter}')

  await expect(canvas.getByText(NOTHING_SENT)).toBeVisible()
  await expect(field).toHaveValue('   ')
}

async function writeTwoLinesAndSend({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', FIELD_NAME)

  await userEvent.type(field, 'One piano{Shift>}{Enter}{/Shift}No lift')
  await expect(field).toHaveValue('One piano\nNo lift')
  await expect(canvas.getByText(NOTHING_SENT)).toBeVisible()

  await userEvent.keyboard('{Enter}')

  const sentLine = canvas.getByText('Sent "One piano No lift" with 0 files')

  await expect(sentLine).toBeVisible()
  await expect(field).toHaveValue('')
}

async function sendOnlyFiles({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', SEND_NAME))

  await expect(canvas.getByText('Sent "" with 1 files')).toBeVisible()
}

async function stopTheAnswer({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', FIELD_NAME)

  await userEvent.type(field, 'One piano{Enter}')
  await expect(canvas.queryByRole('button', SEND_NAME)).toBeNull()

  await userEvent.type(field, 'And a sofa{Enter}')
  await expect(field).toHaveValue('And a sofa')

  await userEvent.click(canvas.getByRole('button', STOP_NAME))

  await expect(canvas.getByText('Stopped')).toBeVisible()
  await expect(canvas.getByRole('button', SEND_NAME)).toBeEnabled()
}

async function writeFiveLinesAndSend({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', FIELD_NAME)
  const emptyHeight = field.clientHeight

  await userEvent.type(field, 'One{Shift>}{Enter}{/Shift}two')

  const twoLineHeight = field.clientHeight

  await expect(twoLineHeight).toBeGreaterThan(emptyHeight)

  await userEvent.type(field, '{Shift>}{Enter}{/Shift}three')

  const highest = field.clientHeight

  await expect(highest).toBeGreaterThan(twoLineHeight)

  await userEvent.type(field, '{Shift>}{Enter}{Enter}{/Shift}five')
  await expect(field.clientHeight).toBe(highest)
  await expect(field.scrollHeight).toBeGreaterThan(highest)

  await userEvent.keyboard('{Enter}')

  await waitFor(async function isSmallAgain() {
    await expect(field.clientHeight).toBe(emptyHeight)
  })
}

async function removeTheFailedFile({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', FIELD_NAME)
  const removeName = { name: `Remove ${copy.failedFile.name}` }

  await userEvent.type(field, 'The plan{Enter}')
  await expect(canvas.getByText(NOTHING_SENT)).toBeVisible()

  await userEvent.click(canvas.getByRole('button', removeName))

  await expect(canvas.queryByText(copy.failedFile.name)).toBeNull()
  await expect(canvas.getByText(copy.completeFile.name)).toBeVisible()
  await expect(canvas.getByRole('button', SEND_NAME)).toBeEnabled()
}

export const EmptyMessageIsNotSent: Story = {
  play: tryToSendNothing,
}

export const EnterSendsAndShiftEnterStartsLine: Story = {
  play: writeTwoLinesAndSend,
}

export const FilesAreSentWithoutWords: Story = {
  args: {
    firstFiles: [{ ...copy.completeFile, status: 'complete' }],
  },
  play: sendOnlyFiles,
}

export const AnswerCanBeStopped: Story = {
  play: stopTheAnswer,
}

export const FieldGrowsAndShrinksAfterSending: Story = {
  play: writeFiveLinesAndSend,
}

export const FailedFileIsRemoved: Story = {
  args: {
    firstFiles: [
      { ...copy.completeFile, status: 'complete' },
      { ...copy.failedFile, status: 'failed' },
    ],
  },
  play: removeTheFailedFile,
}

export const Conversation: Story = {
  render: ChatInputShowcase,
}
