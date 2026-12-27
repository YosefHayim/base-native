import { Avatar, AvatarBadge, AvatarFallback } from 'base-native/avatar'
import { Bubble, BubbleContent } from 'base-native/bubble'
import { Card } from 'base-native/card'
import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { MessageComposer } from 'base-native/message'
import { Text } from 'base-native/text'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/pottery-studio.json'

export function MemberChat() {
  const looks = useLooks(describeLooks)

  return (
    <Card entrance="none">
      <View style={looks.member}>
        <Avatar entrance="none">
          <AvatarFallback>{copy.chatInitials}</AvatarFallback>
          <AvatarBadge />
        </Avatar>
        <View>
          <Text style={looks.name}>{copy.chatName}</Text>
          <Text style={looks.line}>{copy.chatLine}</Text>
        </View>
      </View>

      <View style={looks.messages}>
        <Bubble align="start" entrance="none" variant="secondary">
          <BubbleContent>{copy.chatQuestion}</BubbleContent>
        </Bubble>
        <Bubble align="end" entrance="none">
          <BubbleContent>{copy.chatAnswer}</BubbleContent>
        </Bubble>
        <Bubble align="start" entrance="none" variant="secondary">
          <BubbleContent>{copy.chatThanks}</BubbleContent>
        </Bubble>
      </View>

      <MessageComposer
        fieldLabel={copy.chatFieldLabel}
        layout="minimal"
        placeholder={copy.chatPlaceholder}
        secondaryLabel=""
        sendLabel={copy.chatSend}
      />
    </Card>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
