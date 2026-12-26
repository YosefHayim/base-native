import { Clipboard, Platform } from 'react-native'

export function copyOnDevice(code: string) {
  // Only reached on the web when the browser refused, so nothing was copied.
  if (Platform.OS == 'web') {
    throw new Error('The browser refused to copy')
  }

  // Deprecated, but the preview app has no clipboard package installed.
  Clipboard.setString(code)
}
