import { Bubble, BubbleContent } from 'base-native/bubble'
import { Button } from 'base-native/button'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
  MessageReaction,
} from 'base-native/message'
import { TextField } from 'base-native/text-field'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/message.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function MessageShowcase() {
  const [typedReply, setTypedReply] = useState('')
  const [sentReply, setSentReply] = useState('')

  function handleSend() {
    if (typedReply == '') {
      return
    }

    setSentReply(typedReply)
    setTypedReply('')
  }

  function handleUnsend() {
    setTypedReply(sentReply)
    setSentReply('')
  }

  return (
    <ShowcaseSheet>
      <MessageGroup style={looks.thread}>
        <Message entrance="none">
          <MessageAvatar>{copy.showcaseInitials}</MessageAvatar>

          <MessageContent>
            <MessageHeader>{copy.showcaseSender}</MessageHeader>
            <Text style={looks.note}>{copy.showcaseNote}</Text>
            <View style={looks.reactions}>
              <MessageReaction count={1} label={copy.showcaseReaction} />
            </View>
          </MessageContent>
        </Message>

        <SentReply reply={sentReply} onUnsend={handleUnsend} />
      </MessageGroup>

      <TextField
        label={copy.showcaseField}
        placeholder={copy.showcasePlaceholder}
        typedText={typedReply}
        onType={setTypedReply}
      />

      <Button label={copy.showcaseSend} onPress={handleSend} />
    </ShowcaseSheet>
  )
}

interface SentReplyProps {
  reply: string
  onUnsend: () => void
}

function SentReply({ reply, onUnsend }: SentReplyProps) {
  if (reply == '') {
    return null
  }

  return (
    <Message align="end" entrance="fade">
      <MessageContent style={looks.mine}>
        <Bubble align="end" entrance="none">
          <BubbleContent>{reply}</BubbleContent>
        </Bubble>
        <MessageFooter>{copy.showcaseSent}</MessageFooter>
        <Button
          label={copy.showcaseUnsend}
          size="small"
          variant="ghost"
          onPress={onUnsend}
        />
      </MessageContent>
    </Message>
  )
}

const looks = StyleSheet.create({
  thread: {
    gap: 16,
  },
  note: {
    color: theme.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
  reactions: {
    flexDirection: 'row',
  },
  mine: {
    alignItems: 'flex-end',
  },
})
