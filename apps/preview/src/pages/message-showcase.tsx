import { Bubble, BubbleContent } from 'base-native/bubble'
import { Button } from 'base-native/button'
import { ChatInput } from 'base-native/chat-input'
import { design } from 'base-native/design'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
  MessageReaction,
} from 'base-native/message'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/message.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function MessageShowcase() {
  const [typedReply, setTypedReply] = useState('')
  const [sentReply, setSentReply] = useState('')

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

      <ChatInput
        entrance="none"
        label={copy.showcaseField}
        placeholder={copy.showcaseField}
        value={typedReply}
        onChangeText={setTypedReply}
        onSend={setSentReply}
      />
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
          size="sm"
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
    color: design.foreground,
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
