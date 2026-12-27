import { Platform, StatusBar } from 'react-native'

// Android measures a place from below the status bar. A modal that also covers
// the status bar starts above it, so there the place is this much lower.
export function readStatusBarHeight(): number {
  if (Platform.OS != 'android') {
    return 0
  }

  return StatusBar.currentHeight ?? 0
}
