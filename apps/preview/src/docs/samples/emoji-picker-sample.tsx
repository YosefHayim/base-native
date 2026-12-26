import { EmojiPicker } from 'base-native/emoji-picker'
import { StyleSheet } from 'react-native'

export function EmojiPickerSample() {
  return <EmojiPicker style={looks.card} />
}

const looks = StyleSheet.create({
  // The thumbnail shows the search and the first rows.
  card: { width: 220, height: 200, alignSelf: 'center' },
})
