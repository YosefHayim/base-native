import { usePathname } from 'expo-router'
import { useSyncExternalStore } from 'react'

import { ROOM_ADDRESS, ROOM_NAME } from './room-messages'

export function useIsInPreviewRoom() {
  const pathname = usePathname()
  const isInCard = useSyncExternalStore(followNothing, readIsInCard, isNever)

  return isInCard || pathname == ROOM_ADDRESS
}

function followNothing() {
  return function stopFollowing() {}
}

export function readIsInCard() {
  return window.parent != window && window.name == ROOM_NAME
}

function isNever() {
  return false
}
