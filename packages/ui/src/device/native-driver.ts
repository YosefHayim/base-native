import { Platform } from 'react-native'

// On a phone the movement runs outside JavaScript, so a busy app keeps it smooth.
// The web has no such driver.
export function canUseNativeDriver(): boolean {
  return Platform.OS != 'web'
}
