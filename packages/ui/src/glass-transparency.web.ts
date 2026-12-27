import { useSyncExternalStore } from 'react'

interface DeviceQuestion {
  matches: boolean
  addEventListener: (event: 'change', updateScreen: () => void) => void
  removeEventListener: (event: 'change', updateScreen: () => void) => void
}

declare function matchMedia(question: string): DeviceQuestion

const LESS_TRANSPARENCY = '(prefers-reduced-transparency: reduce)'

export function useReducedTransparency(): boolean {
  return useSyncExternalStore(
    followBrowser,
    readReducedTransparency,
    readReducedTransparencyOnServer,
  )
}

function followBrowser(updateScreen: () => void) {
  const answer = matchMedia(LESS_TRANSPARENCY)

  answer.addEventListener('change', updateScreen)

  return function stopFollowing() {
    answer.removeEventListener('change', updateScreen)
  }
}

function readReducedTransparency(): boolean {
  return matchMedia(LESS_TRANSPARENCY).matches
}

// The server cannot know the setting, and the first screen must match its page.
function readReducedTransparencyOnServer(): boolean {
  return false
}
