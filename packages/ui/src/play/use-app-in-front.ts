import { useSyncExternalStore } from 'react'
import { AppState } from 'react-native'

// False while the app is in the background, or its tab is not the one shown.
export function useAppInFront(): boolean {
  return useSyncExternalStore(followAppState, readInFront, readInFrontOnServer)
}

function followAppState(onChange: () => void) {
  const subscription = AppState.addEventListener('change', onChange)

  return function stopFollowing() {
    subscription.remove()
  }
}

// Unknown, for a moment at the start of an iPhone app, counts as in front.
function readInFront() {
  return AppState.currentState != 'background'
}

function readInFrontOnServer() {
  return true
}
