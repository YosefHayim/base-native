import { StyleSheet } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ReactionPicker } from 'touchmade/reaction-picker'

import copy from '@/copy/reaction-picker.json'

export function ReactionPickerCardPicture() {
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
