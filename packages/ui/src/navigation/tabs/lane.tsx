import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  ScrollView,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import { readCenteredOffset } from '../../choices/centered-offset'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import {
  type MarkerFrame,
  readFrameCenter,
} from '../../motion/moving-marker-shape'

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
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null)
  const hasScrolled = useRef(false)
  const [contentLength, setContentLength] = useState(0)
  const [windowLength, setWindowLength] = useState(0)
  let openCenter: number | null = null

  if (openFrame != null) {
    openCenter = readFrameCenter(openFrame)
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

  function rememberWindow(event: LayoutChangeEvent) {
    setWindowLength(event.nativeEvent.layout.width)
  }

  return (
    <ScrollView
      ref={scroller}
      contentContainerStyle={styles.content}
      horizontal={true}
      showsHorizontalScrollIndicator={false}
      style={[styles.lane, hasTray && styles.trayCorners, style]}
      onContentSizeChange={setContentLength}
      onLayout={rememberWindow}
    >
      {children}
    </ScrollView>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    lane: {
      alignSelf: 'flex-start',
      flexGrow: 0,
      maxWidth: '100%',
    },
    trayCorners: {
      borderRadius: design.radiusLarge,
    },
    content: {
      flexGrow: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
