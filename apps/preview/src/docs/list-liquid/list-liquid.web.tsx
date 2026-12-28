import { type ComponentRef, useEffect, useRef } from 'react'
import { View } from 'react-native'
import { useReducedMotion, useTimeScale } from 'touchmade/use-reduced-motion'
import { useMarkerStrength } from 'touchmade/use-selection-motion'

import { followList } from './follow-list'

// The website has one list.
let shownList: ReturnType<typeof followList> | null = null

// The highlight lies behind the rows and moves with the page of the list.
export function ListLiquid() {
  const markRef = useRef<ComponentRef<typeof View>>(null)
  const isMotionReduced = useReducedMotion()
  const strength = useMarkerStrength()
  const timeScale = useTimeScale()

  useEffect(
    function bringTheListToLife() {
      const markNode: unknown = markRef.current
      const list = document.getElementById('docs-list-groups')

      if (markNode instanceof HTMLElement == false || list == null) {
        return
      }

      shownList = followList(
        { list, markNode },
        { isMotionReduced, strength, timeScale },
      )

      return function letItRest() {
        shownList?.stop()
        shownList = null
      }
    },
    [isMotionReduced, strength, timeScale],
  )

  return (
    <View ref={markRef} aria-hidden id="docs-list-mark">
      <MarkShape color="hovered" />
      <MarkShape color="current" />
    </View>
  )
}

interface MarkShapeProps {
  color: 'hovered' | 'current'
}

// Two round ends and a middle that grows, so the corners never get longer.
function MarkShape({ color }: MarkShapeProps) {
  return (
    <View testID={`mark-${color}`}>
      <View />
      <View />
      <View />
    </View>
  )
}

export function foldGroup(groupTitle: string, isOpen: boolean) {
  const group = document.querySelector(
    `#docs-list-groups [role=group][aria-label="${groupTitle}"]`,
  )
  const section = group?.closest<HTMLElement>('[data-testid=list-section]')

  if (section != null) {
    shownList?.foldGroup(section, isOpen)
  }
}
