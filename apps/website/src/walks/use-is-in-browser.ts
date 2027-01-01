import { useSyncExternalStore } from 'react'

function neverChanges() {
  return function stopWatching() {}
}

// The website is drawn on a server first, where a browser can't be asked what
// it knows.
export function useIsInBrowser(isKnown: () => boolean) {
  return useSyncExternalStore(neverChanges, isKnown, function onServer() {
    return false
  })
}
