import { useState, useSyncExternalStore } from 'react'

// True for what already stood in a page that was built ahead of time. What is
// drawn later, such as the next page, is measured before anybody sees it.
export function useWasBuiltAhead() {
  const isWakingUp = useIsWakingUp()
  const [wasBuiltAhead] = useState(isWakingUp)

  return wasBuiltAhead
}

// True for the first drawing of a built page, which has to be the built one.
export function useIsWakingUp() {
  return useSyncExternalStore(followNothing, readNo, readYes)
}

function followNothing() {
  return function stopFollowing() {}
}

function readNo() {
  return false
}

function readYes() {
  return true
}
