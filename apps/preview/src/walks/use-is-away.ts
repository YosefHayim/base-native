import { createContext, useContext, useSyncExternalStore } from 'react'
import { AppState } from 'react-native'

// Every moving screen says it for what it shows.
export const InFrontContext = createContext(true)

function followApp(onChange: () => void) {
  const following = AppState.addEventListener('change', onChange)

  return function stopFollowing() {
    following.remove()
  }
}

function isAppHidden() {
  return AppState.currentState == 'background'
}

// Another screen lies over this one, or nobody looks at the page. Then nothing
// may listen or film.
export function useIsAway() {
  const isInFront = useContext(InFrontContext)
  const isHidden = useSyncExternalStore(
    followApp,
    isAppHidden,
    function onServer() {
      return false
    },
  )

  return isInFront == false || isHidden
}
