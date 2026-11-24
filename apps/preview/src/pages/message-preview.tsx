import {
  Message,
  MessageAvatar,
  MessageComposer,
  MessageContent,
  MessageHeader,
  MessageReaction,
} from 'base-native/message'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/message.json'

interface ReactionCopy {
  label: string
  count: number
}

const reactionCopies: readonly ReactionCopy[] = [
  { label: copy.likeLabel, count: copy.likeStart },
  { label: copy.thanksLabel, count: copy.thanksStart },
]

function showReaction(reaction: ReactionCopy) {
  return (
    <MessageReaction
      key={reaction.label}
      count={reaction.count}
      label={reaction.label}
    />
  )
}

export function MessagePreview() {
  return (
    <View style={looks.stack}>
      <View style={looks.sample}>
        <Text style={looks.caption}>{copy.minimalCaption}</Text>
        <MessageComposer
          fieldLabel={copy.fieldLabel}
          layout="minimal"
          placeholder={copy.placeholder}
          secondaryLabel={copy.secondaryLabel}
          sendLabel={copy.sendLabel}
        />
      </View>

      <View style={looks.sample}>
        <Text style={looks.caption}>{copy.reactionsCaption}</Text>
        <Message align="start">
          <MessageAvatar>{copy.reactionAvatar}</MessageAvatar>

          <MessageContent>
            <MessageHeader>{copy.reactionHeader}</MessageHeader>

            <Text style={looks.note}>{copy.reactionNote}</Text>

            <View style={looks.reactions}>
              {reactionCopies.map(showReaction)}
            </View>
          </MessageContent>
        </Message>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
    gap: theme.dialogGap,
  },
  sample: {
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  note: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  reactions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
})
