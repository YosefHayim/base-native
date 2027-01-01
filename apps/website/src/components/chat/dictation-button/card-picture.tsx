import { StyleSheet } from 'react-native'
import { DictationButton } from 'touchmade/dictation-button'

export function DictationButtonCardPicture() {
  return (
    <DictationButton
      heardWords=""
      level={0.6}
      listening={true}
      onChangeText={keepText}
      style={styles.middle}
      text=""
    />
  )
}

function keepText() {}

const styles = StyleSheet.create({
  middle: {
    alignSelf: 'center',
  },
})
