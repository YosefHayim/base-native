import { Bubble, BubbleContent } from 'base-native/bubble'
import { ReactionPicker } from 'base-native/reaction-picker'
import { StyleSheet } from 'react-native'

import copy from '@/copy/reaction-picker.json'

export function ReactionPickerSample() {
  return (
    <ReactionPicker
      defaultValue={copy.startCounts}
      label={copy.startText}
      style={looks.message}
    >
      <Bubble entrance="none" style={looks.bubble} variant="muted">
        <BubbleContent>{copy.startText}</BubbleContent>
      </Bubble>
    </ReactionPicker>
  )
}

const looks = StyleSheet.create({
  message: {
    width: 200,
    alignSelf: 'center',
  },
  bubble: {
    maxWidth: 200,
  },
})
