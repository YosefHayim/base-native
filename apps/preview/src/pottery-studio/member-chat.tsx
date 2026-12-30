import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Avatar, AvatarBadge, AvatarFallback } from 'touchmade/avatar'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Card } from 'touchmade/card'
import { ChatInput } from 'touchmade/chat-input'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Text } from 'touchmade/text'

import copy from '@/copy/pottery-studio.json'

interface SentReply {
  id: string
  words: string
}

export function MemberChat() {
  const styles = useStyles(createStyles)
  const [sentReplies, setSentReplies] = useState<readonly SentReply[]>([])

  function addReply(words: string) {
    const id = `reply-${sentReplies.length}`

    setSentReplies([...sentReplies, { id, words }])
  }

  return (
    <Card entrance="none">
      <View style={styles.member}>
        <Avatar entrance="none">
          <AvatarFallback>{copy.chatInitials}</AvatarFallback>
          <AvatarBadge />
        </Avatar>
        <View>
          <Text style={styles.name}>{copy.chatName}</Text>
          <Text style={styles.line}>{copy.chatLine}</Text>
        </View>
      </View>

      <View style={styles.messages}>
        <Bubble align="start" entrance="none" variant="secondary">
          <BubbleContent>{copy.chatQuestion}</BubbleContent>
        </Bubble>
        <Bubble align="end" entrance="none">
          <BubbleContent>{copy.chatAnswer}</BubbleContent>
        </Bubble>
        <Bubble align="start" entrance="none" variant="secondary">
          <BubbleContent>{copy.chatThanks}</BubbleContent>
        </Bubble>

        {sentReplies.map(function showReply(reply) {
          return (
            <Bubble align="end" key={reply.id}>
              <BubbleContent>{reply.words}</BubbleContent>
            </Bubble>
          )
        })}
      </View>

      <ChatInput
        entrance="none"
        label={copy.chatFieldLabel}
        onSend={addReply}
        placeholder={copy.chatPlaceholder}
        words={{ send: copy.chatSend }}
      />
    </Card>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    member: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.fieldPaddingHorizontal,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    line: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    messages: {
      gap: design.actionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
