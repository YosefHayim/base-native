import { Platform, type ViewStyle } from 'react-native'

import type { Direction } from '../design/direction'

// A phone reads the direction from the style. A browser reads it from `dir`, and
// doesn't know this style. What is never mirrored uses keepsLeftOnLeft.
export function pickPhoneDirection(direction: Direction): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction }
}
