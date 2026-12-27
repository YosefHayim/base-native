import type { Meta, StoryObj } from '@storybook/react-native'
import { design } from 'base-native/design'
import {
  Message,
  MessageAvatar,
  MessageComposer,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
  MessageReaction,
  MessageStatus,
} from 'base-native/message'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/message.json'

interface MessageSample {
  id: string
  align: 'start' | 'end'
  avatar: string
  header: string
  note: string
  footer: string
}

interface MessageSampleViewProps {
  sample: MessageSample
}

interface ReceiptSample {
  id: string
  note: string
  receipt: 'sent' | 'read'
  mark: string
}

interface ReceiptMessageProps {
  sample: ReceiptSample
}

interface ReactionCopy {
  label: string
  count: number
}

const messageSamples: readonly MessageSample[] = [
  {
    id: 'start',
    align: 'start',
    avatar: copy.startAvatar,
    header: copy.startHeader,
    note: copy.startNote,
    footer: copy.startFooter,
  },
  {
    id: 'end',
    align: 'end',
    avatar: copy.endAvatar,
    header: copy.endHeader,
    note: copy.endNote,
    footer: copy.endFooter,
  },
]

const receiptSamples: readonly ReceiptSample[] = [
  {
    id: 'sent',
    note: copy.statusSentNote,
    receipt: 'sent',
    mark: copy.sentMark,
  },
  {
    id: 'read',
    note: copy.statusReadNote,
    receipt: 'read',
    mark: copy.readMark,
  },
]

const reactionCopies: readonly ReactionCopy[] = [
  { label: copy.likeLabel, count: copy.likeStart },
  { label: copy.thanksLabel, count: copy.thanksStart },
]

function MessageSampleView({ sample }: MessageSampleViewProps) {
  return (
    <Message align={sample.align}>
      <MessageAvatar>{sample.avatar}</MessageAvatar>

      <MessageContent>
        <MessageHeader>{sample.header}</MessageHeader>

        <Text style={looks.note}>{sample.note}</Text>

        <MessageFooter>{sample.footer}</MessageFooter>
      </MessageContent>
    </Message>
  )
}

function showMessageSample(sample: MessageSample) {
  return <MessageSampleView key={sample.id} sample={sample} />
}

function GroupStory() {
  return (
    <MessageGroup style={looks.group}>
      {messageSamples.map(showMessageSample)}
    </MessageGroup>
  )
}

function ReceiptMessage({ sample }: ReceiptMessageProps) {
  return (
    <Message align="end">
      <MessageAvatar>{copy.endAvatar}</MessageAvatar>

      <MessageContent>
        <MessageHeader>{copy.endHeader}</MessageHeader>

        <Text style={looks.note}>{sample.note}</Text>

        <MessageFooter>
          <MessageStatus label={sample.mark} status={sample.receipt} />
        </MessageFooter>
      </MessageContent>
    </Message>
  )
}

function showReceiptMessage(sample: ReceiptSample) {
  return <ReceiptMessage key={sample.id} sample={sample} />
}

function StatusStory() {
  return (
    <MessageGroup style={looks.group}>
      {receiptSamples.map(showReceiptMessage)}
    </MessageGroup>
  )
}

function MinimalStory() {
  return (
    <MessageComposer
      fieldLabel={copy.fieldLabel}
      layout="minimal"
      placeholder={copy.placeholder}
      secondaryLabel={copy.secondaryLabel}
      sendLabel={copy.sendLabel}
      style={looks.group}
    />
  )
}

function TextareaStory() {
  return (
    <MessageComposer
      fieldLabel={copy.fieldLabel}
      layout="textarea"
      placeholder={copy.placeholder}
      secondaryLabel={copy.secondaryLabel}
      sendLabel={copy.sendLabel}
      style={looks.group}
    />
  )
}

const receiveSentNote = fn()
const attachFile = fn()

function AdvancedStory() {
  return (
    <MessageComposer
      fieldLabel={copy.fieldLabel}
      layout="advanced"
      onSecondaryPress={attachFile}
      onSend={receiveSentNote}
      placeholder={copy.placeholder}
      secondaryLabel={copy.secondaryLabel}
      sendLabel={copy.sendLabel}
      style={looks.group}
    />
  )
}

function showReaction(reaction: ReactionCopy) {
  return (
    <MessageReaction
      key={reaction.label}
      count={reaction.count}
      label={reaction.label}
    />
  )
}

function ReactionsStory() {
  return (
    <Message align="start" style={looks.group}>
      <MessageAvatar>{copy.reactionAvatar}</MessageAvatar>

      <MessageContent>
        <MessageHeader>{copy.reactionHeader}</MessageHeader>

        <Text style={looks.note}>{copy.reactionNote}</Text>

        <View style={looks.reactions}>{reactionCopies.map(showReaction)}</View>
      </MessageContent>
    </Message>
  )
}

const meta = {
  title: 'Message',
  component: GroupStory,
} satisfies Meta<typeof GroupStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function sendALine({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', { name: copy.fieldLabel })

  await userEvent.type(field, copy.typedLine)

  const sendButton = canvas.getByRole('button', { name: copy.sendLabel })

  await userEvent.click(sendButton)

  const sentLine = canvas.getByText(copy.typedLine)

  await expect(sentLine).toBeVisible()
}

async function tellsTheAppWhatWasSent(step: PlayStep) {
  receiveSentNote.mockClear()
  attachFile.mockClear()

  await sendALine(step)

  await expect(receiveSentNote).toHaveBeenCalledExactlyOnceWith(copy.typedLine)

  const attachButton = step.canvas.getByRole('button', {
    name: copy.secondaryLabel,
  })

  await step.userEvent.click(attachButton)

  await expect(attachFile).toHaveBeenCalledOnce()
}

async function raiseTheFirstReaction({ canvas, userEvent }: PlayStep) {
  const likeStartName = `${copy.likeLabel} ${copy.likeStart}`
  const likeButton = canvas.getByRole('button', { name: likeStartName })

  await expect(likeButton).toBeVisible()

  await userEvent.click(likeButton)

  const likeNextName = `${copy.likeLabel} ${copy.likeNext}`
  const raisedLike = canvas.getByRole('button', { name: likeNextName })

  await expect(raisedLike).toBeVisible()
}

export const Group: Story = {}

export const Status: Story = {
  render: StatusStory,
}

export const Minimal: Story = {
  render: MinimalStory,
  play: sendALine,
}

export const Textarea: Story = {
  render: TextareaStory,
}

export const Advanced: Story = {
  render: AdvancedStory,
  play: tellsTheAppWhatWasSent,
}

export const Reactions: Story = {
  render: ReactionsStory,
  play: raiseTheFirstReaction,
}

const looks = StyleSheet.create({
  group: {
    width: '100%',
    maxWidth: design.dialogMaxWidth,
  },
  note: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
  reactions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: design.actionGap,
  },
})
