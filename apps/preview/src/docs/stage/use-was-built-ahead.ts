import { useState, useSyncExternalStore } from 'react'

// True for what already stood in a page that was built ahead of time. What is
// drawn later, such as the next page, is measured before anybody sees it.
export function useWasBuiltAhead() {
  const isWakingUp = useSyncExternalStore(followNothing, readNo, readYes)
  const [wasBuiltAhead] = useState(isWakingUp)

  return wasBuiltAhead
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
