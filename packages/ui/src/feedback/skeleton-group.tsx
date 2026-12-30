import { type ComponentRef, type ReactNode, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { Announcement } from '../device/announcement'
import { CrossFade } from '../motion/cross-fade'
import { SharedLitGroup, SkeletonLight } from './skeleton-light'
import { SharedPlateLight } from './skeleton-shared-light'
import { useCoverVisible } from './use-cover-visible'

interface SkeletonGroupProps {
  busy: boolean
  // The plates, made of Skeletons in the shape of the content.
  plates: ReactNode
  children: ReactNode
  // What a screen reader says while it loads, and when the content is here.
  label: string
  arrivedLabel: string
  // An answer that is faster than this shows no plates at all.
  delay?: number
  style?: StyleProp<ViewStyle>
}

// One light runs over all plates, and the content comes out of them. Loading
// again keeps the content that is shown.
export function SkeletonGroup({
  busy,
  plates,
  children,
  label,
  arrivedLabel,
  delay = 300,
  style,
}: SkeletonGroupProps) {
  const isVisible = useCoverVisible(busy, delay)
  const groupRef = useRef<ComponentRef<typeof View>>(null)
  const [width, setWidth] = useState(0)
  const [hasArrived, setHasArrived] = useState(busy == false)
  const [hasShownPlates, setHasShownPlates] = useState(false)

  if (isVisible && hasShownPlates == false) {
    setHasShownPlates(true)
  }

  if (busy == false && isVisible == false && hasArrived == false) {
    setHasArrived(true)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  let spokenWords = ''

  if (isVisible && hasArrived == false) {
    spokenWords = label
  }

  if (hasArrived && hasShownPlates) {
    spokenWords = arrivedLabel
  }

  let sheetName = 'plates'

  if (hasArrived) {
    sheetName = 'content'
  }

  return (
    <View
      ref={groupRef}
      aria-busy={busy}
      onLayout={rememberWidth}
      style={style}
    >
      <CrossFade name={sheetName}>
        {hasArrived && children}

        {hasArrived == false && (
          // Until they show, they only hold the room.
          <View aria-hidden={true} style={isVisible == false && styles.unseen}>
            <SharedLitGroup value={{ ref: groupRef, width }}>
              <SharedPlateLight value={<SkeletonLight />}>
                {plates}
              </SharedPlateLight>
            </SharedLitGroup>
          </View>
        )}
      </CrossFade>

      <Announcement words={spokenWords} />
    </View>
  )
}

const styles = StyleSheet.create({
  unseen: {
    opacity: 0,
  },
})
