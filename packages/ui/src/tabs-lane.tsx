import { type ComponentRef, type ReactNode, useEffect, useRef } from 'react'
import {
  Platform,
  ScrollView,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

import { readCenteredOffset } from './chip-group-rules'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { useIsRightToLeft } from './moving-marker'
import { type MarkerFrame, readFrameCenter } from './moving-marker-shape'
import { ScrollFade, useScrollFade } from './scroll-fade'
import { useReducedMotion } from './use-reduced-motion'

interface TabsLaneProps {
  children: ReactNode
  openFrame: MarkerFrame | undefined
  hasTray: boolean
  style: StyleProp<ViewStyle>
}

// More tabs than fit scroll sideways, and the open one comes into view.
export function TabsLane({
  children,
  openFrame,
  hasTray,
  style,
}: TabsLaneProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null)
  const hasScrolled = useRef(false)
  const track = useScrollFade('horizontal')
  const { contentLength, windowLength } = track
  let openCenter: number | null = null
  let fadeColor = design.background

  if (openFrame != null) {
    openCenter = readFrameCenter(openFrame)
  }

  if (hasTray) {
    fadeColor = design.secondary
  }

  useEffect(
    function bringOpenTabToMiddle() {
      if (openCenter == null || contentLength <= windowLength) {
        return
      }

      const offset = readCenteredOffset({
        center: openCenter,
        contentLength,
        windowLength,
        countsBackwards: isRightToLeft && Platform.OS == 'web',
      })

      // The first time it is simply there.
      scroller.current?.scrollTo({
        x: offset,
        animated: hasScrolled.current && isMotionReduced == false,
      })
      hasScrolled.current = true
    },
    [openCenter, contentLength, windowLength, isRightToLeft, isMotionReduced],
  )

  return (
    <ScrollFade
      entrance="none"
      fadeColor={fadeColor}
      style={[looks.lane, style]}
      track={track}
    >
      <ScrollView
        ref={scroller}
        contentContainerStyle={looks.content}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        style={[looks.scroller, hasTray && looks.trayCorners]}
        {...track.listProps}
      >
        {children}
      </ScrollView>
    </ScrollFade>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    lane: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
    },
    scroller: {
      flexGrow: 0,
    },
    trayCorners: {
      borderRadius: design.radiusLarge,
    },
    content: {
      flexGrow: 1,
    },
  })

  return looks
}

prepareLooks(describeLooks)
