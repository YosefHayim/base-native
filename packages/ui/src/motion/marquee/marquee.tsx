import {
  type ComponentRef,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { EndlessMove } from '../endless-move/endless-move'
import type { MoveStop } from '../endless-move/stops'
import { MarqueeCopy } from './copy'

export type MarqueeDirection = 'start' | 'end'

interface MarqueeProps {
  children: ReactNode
  label?: string
  speed?: number
  direction?: MarqueeDirection
  gap?: number
  pauseOnHover?: boolean
  edgeColor?: string
  style?: StyleProp<ViewStyle>
}

interface MovingRowProps {
  children: ReactNode
  speed: number
  direction: MarqueeDirection
  gap: number
  isPausedOnHover: boolean
  edgeColor: string
}

interface SoftEdgesProps {
  color: string
}

interface ScrolledFrame {
  scrollLeft: number
}

interface WebElement {
  matches: (selector: string) => boolean
  scrollIntoView: (options: { block: 'nearest'; inline: 'center' }) => void
}

export function Marquee({
  children,
  label,
  speed = 40,
  direction = 'start',
  gap,
  pauseOnHover: isPausedOnHover = true,
  edgeColor,
  style,
}: MarqueeProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const shownGap = gap ?? design.dialogGap

  if (isMotionReduced) {
    return (
      <View aria-label={label} role="group" style={[styles.box, style]}>
        <ScrollView
          contentContainerStyle={[
            styles.row,
            { gap: shownGap, paddingHorizontal: shownGap },
          ]}
          horizontal
          tabIndex={0}
        >
          {children}
        </ScrollView>
      </View>
    )
  }

  return (
    <View aria-label={label} role="group" style={[styles.box, style]}>
      <MovingRow
        direction={direction}
        edgeColor={edgeColor ?? design.background}
        gap={shownGap}
        isPausedOnHover={isPausedOnHover}
        speed={speed}
      >
        {children}
      </MovingRow>
    </View>
  )
}

function MovingRow({
  children,
  speed,
  direction,
  gap,
  isPausedOnHover,
  edgeColor,
}: MovingRowProps) {
  const styles = useStyles(createStyles)
  const frameRef = useRef<ComponentRef<typeof View>>(null)
  const [frameWidth, setFrameWidth] = useState(0)
  const [rowWidth, setRowWidth] = useState(0)
  const [firstRowStart, setFirstRowStart] = useState(0)
  const [secondRowStart, setSecondRowStart] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isTouched, setIsTouched] = useState(false)
  const [isFocused, setIsFocused] = useState(false)

  // Below zero in a right-to-left app, where the next row lies to the left.
  const rowShift = secondRowStart - firstRowStart
  const lapWidth = Math.abs(rowShift)
  const isHeldByMouse = isHovered && isPausedOnHover

  const stops = useMemo(
    function planLap(): MoveStop[] {
      const [lapStart, lapEnd] = pickGlideRange(direction, rowShift)

      // The keyboard only reaches the first row, so that one stays in view.
      if (isFocused) {
        return [{ translateX: Math.sign(rowShift) * FOCUS_RING_ROOM }]
      }

      if (lapWidth == 0 || speed <= 0) {
        return [{ translateX: lapStart }]
      }

      return [
        { translateX: lapStart },
        { translateX: lapEnd, milliseconds: (lapWidth / speed) * 1000 },
      ]
    },
    [direction, isFocused, lapWidth, rowShift, speed],
  )

  function measureFrame(event: LayoutChangeEvent) {
    setFrameWidth(event.nativeEvent.layout.width)
  }

  function measureRow(event: LayoutChangeEvent) {
    setRowWidth(event.nativeEvent.layout.width)
  }

  function placeFirstRow(event: LayoutChangeEvent) {
    setFirstRowStart(event.nativeEvent.layout.x)
  }

  function placeSecondRow(event: LayoutChangeEvent) {
    setSecondRowStart(event.nativeEvent.layout.x)
  }

  function handleFocus(event: { target: unknown }) {
    const focusedElement = event.target
    const isOnWeb = isWebElement(focusedElement)

    // On the web a press gives focus too. Only the keyboard makes it visible.
    if (isOnWeb && focusedElement.matches(':focus-visible') == false) {
      return
    }

    setIsFocused(true)

    if (isOnWeb) {
      requestAnimationFrame(function showFocusedElement() {
        focusedElement.scrollIntoView({ block: 'nearest', inline: 'center' })
      })
    }
  }

  function handleBlur() {
    const frame: unknown = frameRef.current

    if (isScrolled(frame)) {
      frame.scrollLeft = 0
    }

    setIsFocused(false)
  }

  function holdWithMouse() {
    setIsHovered(true)
  }

  function releaseWithMouse() {
    setIsHovered(false)
  }

  function holdWithFinger() {
    setIsTouched(true)
  }

  function releaseWithFinger() {
    setIsTouched(false)
  }

  const rowLook = [styles.row, { gap, paddingEnd: gap }]
  const lapLook = [styles.row, pickLapWidth(rowWidth)]

  return (
    <>
      <View
        onBlur={handleBlur}
        onFocus={handleFocus}
        onLayout={measureFrame}
        onPointerEnter={holdWithMouse}
        onPointerLeave={releaseWithMouse}
        onTouchCancel={releaseWithFinger}
        onTouchEnd={releaseWithFinger}
        onTouchStart={holdWithFinger}
        ref={frameRef}
        style={[styles.frame, { overflow: pickFrameOverflow() }]}
      >
        <EndlessMove
          isPaused={isHeldByMouse || isTouched}
          stops={stops}
          style={styles.row}
        >
          <View onLayout={placeFirstRow} style={lapLook}>
            <View onLayout={measureRow} style={rowLook}>
              {children}
            </View>
          </View>

          <View onLayout={placeSecondRow} style={lapLook}>
            <MarqueeCopy style={rowLook}>{children}</MarqueeCopy>
          </View>

          {listExtraCopies(frameWidth, rowWidth).map(function showCopy(copy) {
            return (
              <View key={copy} style={lapLook}>
                <MarqueeCopy style={rowLook}>{children}</MarqueeCopy>
              </View>
            )
          })}
        </EndlessMove>
      </View>

      {isFocused == false && <SoftEdges color={edgeColor} />}
    </>
  )
}

// Both ends are the same, so the drawing also fits a right-to-left app.
function SoftEdges({ color }: SoftEdgesProps) {
  const styles = useStyles(createStyles)
  const paintId = `marquee-edges-${useId()}`

  return (
    <View aria-hidden pointerEvents="none" style={styles.edges}>
      <Svg height="100%" width="100%">
        <Defs>
          <LinearGradient id={paintId} x1="0" x2="1" y1="0" y2="0">
            <Stop offset="0" stopColor={color} stopOpacity={1} />
            <Stop offset="0.12" stopColor={color} stopOpacity={0} />
            <Stop offset="0.88" stopColor={color} stopOpacity={0} />
            <Stop offset="1" stopColor={color} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${paintId})`} height="100%" width="100%" />
      </Svg>
    </View>
  )
}

const FOCUS_RING_ROOM = 5

function createStyles() {
  const styles = StyleSheet.create({
    box: {
      alignSelf: 'stretch',
    },
    // The frame cuts the row off, so it leaves room for a focus ring.
    frame: {
      flexDirection: 'row',
      paddingVertical: FOCUS_RING_ROOM,
      marginVertical: -FOCUS_RING_ROOM,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 0,
    },
    edges: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
  })

  return styles
}

// On a phone, only 'scroll' lets a row be wider than its frame when it is
// measured. On the web that would draw a scrollbar.
function pickFrameOverflow(): 'hidden' | 'scroll' {
  if (Platform.OS == 'web') {
    return 'hidden'
  }

  return 'scroll'
}

// A whole number of pixels for each row, so no seam opens between two rows.
function pickLapWidth(rowWidth: number) {
  if (rowWidth == 0) {
    return null
  }

  return { width: rowWidth }
}

export function pickGlideRange(
  direction: MarqueeDirection,
  rowShift: number,
): [number, number] {
  if (direction == 'start') {
    return [0, -rowShift]
  }

  return [-rowShift, 0]
}

// Two rows are always there. A short row needs more, so the frame is never empty
// while the first row leaves it.
export function listExtraCopies(
  frameWidth: number,
  rowWidth: number,
): number[] {
  if (rowWidth == 0) {
    return []
  }

  const rowsInFrame = Math.ceil(frameWidth / rowWidth)
  const extraCopies = Math.max(rowsInFrame - 1, 0)

  return Array.from(Array(extraCopies).keys())
}

function isScrolled(frame: unknown): frame is ScrolledFrame {
  return (
    typeof frame == 'object' &&
    frame != null &&
    'scrollLeft' in frame &&
    typeof frame.scrollLeft == 'number' &&
    frame.scrollLeft != 0
  )
}

function isWebElement(element: unknown): element is WebElement {
  return (
    typeof element == 'object' &&
    element != null &&
    'matches' in element &&
    'scrollIntoView' in element
  )
}

prepareStyles(createStyles)
