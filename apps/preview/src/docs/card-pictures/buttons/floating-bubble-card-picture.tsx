import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { FloatingBubble } from 'touchmade/floating-bubble'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/floating-bubble.json'

export function FloatingBubbleCardPicture() {
  return (
    <View style={looks.screen}>
      <View style={looks.line} />
      <View style={looks.line} />
      <View style={looks.line} />
      <View style={looks.line} />

      <FloatingBubble
        count={3}
        defaultValue={{ side: 'end', height: 0.8 }}
        entrance="none"
        label={copy.messages}
      >
        <Icon color="primaryForeground" name="chat" />
      </FloatingBubble>
    </View>
  )
}

const looks = StyleSheet.create({
  screen: {
    width: 200,
    height: 150,
    gap: 18,
    padding: 16,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: design.accent,
  },
  line: {
    height: 8,
    borderRadius: 4,
    backgroundColor: design.secondaryPressed,
  },
})
