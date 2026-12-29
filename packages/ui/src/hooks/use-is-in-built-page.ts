import { useSyncExternalStore } from 'react'

// True while a web page is built ahead of time, and for the first moment of a
// visit. The clock says something else by then, so a time has to wait for it.
// On a phone it is always false.
export function useIsInBuiltPage(): boolean {
  return useSyncExternalStore(subscribeToNothing, readOnScreen, readInBuiltPage)
}

function subscribeToNothing() {
  return function stopListening() {}
}

function readOnScreen() {
  return false
}

function readInBuiltPage() {
  return true
}
