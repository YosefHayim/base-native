// The letters an article is read in, shared by the text and the choice of size.
import { Platform } from 'react-native'

// Letters with feet lead the eye along a long line.
export const READING_LETTERS = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'ui-serif, Georgia, serif',
})

export const LETTER_LOOKS = {
  small: { fontSize: 16, lineHeight: 26 },
  normal: { fontSize: 19, lineHeight: 31 },
  large: { fontSize: 23, lineHeight: 36 },
  huge: { fontSize: 28, lineHeight: 42 },
}
