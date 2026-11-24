import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from 'base-native/message'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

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

const MESSAGE_SAMPLES: readonly MessageSample[] = [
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

export function MessagePreview() {
  return (
    <MessageGroup style={looks.group}>
      {MESSAGE_SAMPLES.map(showMessageSample)}
    </MessageGroup>
  )
}

const looks = StyleSheet.create({
  group: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
  note: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
})
