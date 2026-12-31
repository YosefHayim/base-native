import { type RefObject, useEffect, useLayoutEffect } from 'react'
import type { ViewInstance } from 'react-native'
import {
  type ArrowKeyGroup,
  followArrowKeys,
  keepOneTabStop,
} from './arrow-keys-page'
import { useRightToLeft } from './use-right-to-left'

interface ArrowKeys extends Pick<ArrowKeyGroup, 'axis' | 'stopRole'> {
  groupRef: RefObject<ViewInstance | null>
  // A group that nobody can press has no place for Tab to stop.
  isOnlyShown?: boolean
}

// Tab reaches a group of tabs or choices once, and the arrow keys move in it.
export function useArrowKeys({
  groupRef,
  stopRole,
  axis,
  isOnlyShown = false,
}: ArrowKeys) {
  const isRightToLeft = useRightToLeft()

  // After every drawing, because the chosen one or the disabled ones changed.
  useLayoutEffect(function moveTabStop() {
    if (isOnlyShown == false) {
      keepOneTabStop(groupRef.current, stopRole)
    }
  })

  useEffect(
    function listenToArrowKeys() {
      return followArrowKeys({
        group: groupRef.current,
        stopRole,
        axis,
        isRightToLeft,
      })
    },
    [groupRef, stopRole, axis, isRightToLeft],
  )
}
