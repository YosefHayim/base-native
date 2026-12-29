import type { RefObject } from 'react'
import type { ViewInstance } from 'react-native'

// A phone moves the picture outside JavaScript and doesn't tell whether it is
// scrolled away, so there it only rests while the app is in the background.
export function useIsOnScreen(
  _picture: RefObject<ViewInstance | null>,
): boolean {
  return true
}
