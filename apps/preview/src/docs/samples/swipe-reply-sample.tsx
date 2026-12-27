import { Bubble, BubbleContent } from 'base-native/bubble'
import { design } from 'base-native/design'
import { Icon } from 'base-native/icon'
import { ReplyQuote } from 'base-native/swipe-reply'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/swipe-reply.json'

const QUOTED = { name: copy.quotedName, text: copy.startText }

// The message is drawn pulled halfway: standing still, nobody sees what it does.
export function SwipeReplySample() {
  return (
    <View style={looks.chat}>
      <View style={looks.pulled}>
        <View style={looks.mark}>
          <Icon color="primaryForeground" name="undo" width={16} />
        </View>
        <Bubble entrance="none" style={looks.bubble} variant="muted">
          <BubbleContent>{copy.startText}</BubbleContent>
        </Bubble>
      </View>

      <ReplyQuote message={QUOTED} />
    </View>
  )
}

const looks = StyleSheet.create({
  chat: {
    width: 200,
    alignSelf: 'center',
    gap: 12,
  },
  pulled: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mark: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: design.primary,
  },
  bubble: {
    maxWidth: 162,
  },
})
