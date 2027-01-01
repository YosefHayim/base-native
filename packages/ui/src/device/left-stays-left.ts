import { Platform, type ViewStyle } from 'react-native'

// For what is never mirrored, such as code or the plan of a room. In an app that
// reads from right to left, a phone draws "left" on the right, and only this
// style stops it. A browser reads the "dir" of the element instead.
export function keepLeftOnTheLeft(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}
