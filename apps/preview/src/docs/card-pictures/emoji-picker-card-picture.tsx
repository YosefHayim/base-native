import { StyleSheet } from 'react-native'
import { EmojiPicker } from 'touchmade/emoji-picker'

export function EmojiPickerCardPicture() {
  return <EmojiPicker style={looks.card} />
}

const looks = StyleSheet.create({
  // The thumbnail shows the search and the first rows.
  card: { width: 220, height: 200, alignSelf: 'center' },
})
