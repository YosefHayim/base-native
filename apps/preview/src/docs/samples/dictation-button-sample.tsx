import { DictationButton } from 'base-native/dictation-button'
import { StyleSheet } from 'react-native'

export function DictationButtonSample() {
  return (
    <DictationButton
      heardWords=""
      level={0.6}
      listening={true}
      onChangeText={keepText}
      style={looks.middle}
      text=""
    />
  )
}

function keepText() {}

const looks = StyleSheet.create({
  middle: {
    alignSelf: 'center',
  },
})
