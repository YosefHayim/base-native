import { Platform, type ViewStyle } from 'react-native'

// A phone that reads from right to left swaps `left` and `right`, and would
// mirror a drawing that is placed by hand. A browser never swaps them, and
// doesn't know this style.
export function keepsLeftOnLeft(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}
