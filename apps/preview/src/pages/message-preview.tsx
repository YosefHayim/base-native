import { design } from 'base-native/design'
import {
  Message,
  MessageAvatar,
  MessageComposer,
  MessageContent,
  MessageHeader,
  MessageReaction,
} from 'base-native/message'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/message.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface ReactionCopy {
  count: number
  label: string
}

type MessageKind = 'minimal' | 'reactions'

interface MessageSampleProps {
  api: string
  kind: MessageKind
  name: string
}

function showReaction(reaction: ReactionCopy) {
  return (
    <MessageReaction
      count={reaction.count}
      key={reaction.label}
      label={reaction.label}
    />
  )
}

function MinimalMessage() {
  return (
    <MessageComposer
      fieldLabel={copy.fieldLabel}
      layout="minimal"
      placeholder={copy.placeholder}
      secondaryLabel={copy.secondaryLabel}
      sendLabel={copy.sendLabel}
      style={looks.fill}
    />
  )
}

function ReactionsMessage() {
  return (
    <Message align="start" entrance="none" style={looks.fill}>
      <MessageAvatar>{copy.reactionAvatar}</MessageAvatar>

      <MessageContent>
        <MessageHeader>{copy.reactionHeader}</MessageHeader>

        <Text style={looks.note}>{copy.reactionNote}</Text>

        <View style={looks.reactions}>{REACTION_COPIES.map(showReaction)}</View>
      </MessageContent>
    </Message>
  )
}

function MessageSample({ kind }: MessageSampleProps) {
  const isMinimal = kind == 'minimal'

  if (isMinimal) {
    return <MinimalMessage />
  }

  return <ReactionsMessage />
}

function showMessageSample(sample: MessageSampleProps) {
  return (
    <SampleCase
      api={sample.api}
      key={sample.kind}
      name={sample.name}
      span="half"
    >
      <MessageSample api={sample.api} kind={sample.kind} name={sample.name} />
    </SampleCase>
  )
}

export function MessagePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutsNote} title={copy.layoutsTitle}>
        {MESSAGE_SAMPLES.map(showMessageSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  fill: {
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

const REACTION_COPIES: readonly ReactionCopy[] = [
  { count: copy.likeStart, label: copy.likeLabel },
  { count: copy.thanksStart, label: copy.thanksLabel },
]

const MESSAGE_SAMPLES: readonly MessageSampleProps[] = [
  {
    api: copy.minimalApi,
    kind: 'minimal',
    name: copy.minimalCaption,
  },
  {
    api: copy.reactionsApi,
    kind: 'reactions',
    name: copy.reactionsCaption,
  },
]
