import { Platform } from 'react-native'

interface MediaAnswer {
  matches: boolean
  addEventListener: (name: 'change', listener: () => void) => void
  removeEventListener: (name: 'change', listener: () => void) => void
}

interface MediaHost {
  matchMedia: (question: string) => MediaAnswer
}

// Asks the browser about the device, such as '(pointer: coarse)'. An app on a
// phone, and a page that is built ahead, have nobody to ask.
export function askMedia(question: string): MediaAnswer | null {
  const host: object = globalThis

  if (Platform.OS != 'web' || canAskMedia(host) == false) {
    return null
  }

  return host.matchMedia(question)
}

function canAskMedia(host: object): host is MediaHost {
  return 'matchMedia' in host && typeof host.matchMedia == 'function'
}
