import { type RefObject, useEffect, useLayoutEffect } from 'react'
import type { ViewInstance } from 'react-native'
import { useIsRightToLeft } from '../design/shared-direction'
import {
  type ArrowKeyGroup,
  followArrowKeys,
  keepOneTabStop,
} from './arrow-keys-page'

interface ArrowKeys extends Pick<ArrowKeyGroup, 'axis' | 'stopRole'> {
  groupRef: RefObject<ViewInstance | null>
}

// Tab reaches a group of tabs or choices once, and the arrow keys move in it.
export function useArrowKeys({ groupRef, stopRole, axis }: ArrowKeys) {
  const isRightToLeft = useIsRightToLeft()

  // After every drawing, because the chosen one or the disabled ones changed.
  useLayoutEffect(function moveTabStop() {
    keepOneTabStop(groupRef.current, stopRole)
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
