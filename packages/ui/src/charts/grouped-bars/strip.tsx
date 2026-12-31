import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { CHANGE_MILLISECONDS, glideEase } from '../../hooks/use-glide'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import { writeBox } from '../chart/boxes'
import type { SeriesAmounts } from '../chart/scale'
import { listStacks } from '../chart/stack'
import { describeSpokenPlace } from '../use-chart-reader'
import { readBarsRange } from './places'
import {
  type BarsSpan,
  moveSpan,
  pickGrabbedPart,
  readKeyMove,
  roundSpan,
  type SpanPart,
} from './span'

export interface StripWords {
  span: string
  spanStart: string
  spanEnd: string
}

interface GroupedBarsStripProps {
  amounts: SeriesAmounts
  labels: readonly string[]
  span: BarsSpan
  onSpanChange: (span: BarsSpan) => void
  width: number
  isRightToLeft: boolean
  words: StripWords
}

interface Drag {
  span: BarsSpan
  part: SpanPart
  startX: number
}

interface GripProps {
  part: SpanPart
  name: string
  slot: number
  written: string
}

const STRIP_HEIGHT = 44
const BARS_HEIGHT = 30
const GRIP_WIDTH = 14
const WIDEST_STRIP_BAR = 10
const FRAME_LINE = 1.5
const QUIET_STRENGTH = 0.4

// A phone tells where a finger is inside the part it touches. Touches have to
// reach the strip itself, or a grip would count from its own edge.
const FRAME_TOUCHES = Platform.select({ web: 'auto', default: 'none' } as const)

// All places in one small row. Its frame is what the chart above shows.
export function GroupedBarsStrip({
  amounts,
  labels,
  span,
  onSpanChange,
  width,
  isRightToLeft,
  words,
}: GroupedBarsStripProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const timeScale = useTimeScale()
  const slotCount = labels.length
  const slotWidth = width / slotCount
  const startEdge = span.first * slotWidth
  const endEdge = (span.last + 1) * slotWidth
  const drag = useRef<Drag | null>(null)
  const [isDragged, setIsDragged] = useState(false)
  const startPlace = useAnimatedValue(startEdge)
  const endPlace = useAnimatedValue(endEdge)
  const hasStood = useRef(false)

  // Under a finger the frame follows it. Otherwise it glides to its places.
  useEffect(
    function followSpan() {
      if (isDragged) {
        return
      }

      let milliseconds = CHANGE_MILLISECONDS * timeScale

      if (hasStood.current == false) {
        hasStood.current = true
        milliseconds = 0
      }

      const glide = Animated.parallel([
        Animated.timing(startPlace, {
          toValue: startEdge,
          duration: milliseconds,
          easing: glideEase,
          useNativeDriver: false,
        }),
        Animated.timing(endPlace, {
          toValue: endEdge,
          duration: milliseconds,
          easing: glideEase,
          useNativeDriver: false,
        }),
      ])

      glide.start()

      return function stopGlide() {
        glide.stop()
      }
    },
    [endEdge, endPlace, isDragged, startEdge, startPlace, timeScale],
  )

  function changeSpan(nextSpan: BarsSpan) {
    if (nextSpan.first != span.first || nextSpan.last != span.last) {
      onSpanChange(nextSpan)
    }
  }

  function startDrag(event: GestureResponderEvent) {
    const { locationX, pageX } = event.nativeEvent
    let touched = locationX

    if (isRightToLeft) {
      touched = width - locationX
    }

    const part = pickGrabbedPart({ touched, startEdge, endEdge })

    drag.current = { span, part, startX: pageX }
    setIsDragged(true)
  }

  function followFinger(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    let movedPoints = event.nativeEvent.pageX - drag.current.startX

    if (isRightToLeft) {
      movedPoints = -movedPoints
    }

    const underFinger = moveSpan({
      span: drag.current.span,
      part: drag.current.part,
      moved: movedPoints / slotWidth,
      slotCount,
    })

    startPlace.setValue(underFinger.first * slotWidth)
    endPlace.setValue((underFinger.last + 1) * slotWidth)
    changeSpan(roundSpan(underFinger))
  }

  function endDrag() {
    drag.current = null
    setIsDragged(false)
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: takeTouch,
    onStart: startDrag,
    onMove: followFinger,
    onEnd: endDrag,
    onLose: endDrag,
  })

  function drawGrip({ part, name, slot, written }: GripProps) {
    function step(moved: number) {
      changeSpan(moveSpan({ span, part, moved, slotCount }))
    }

    function handleKeyDown(event: KeyDownEvent) {
      const moved = readKeyMove(event.nativeEvent.key, isRightToLeft)

      if (moved == null) {
        return
      }

      event.preventDefault()
      step(moved)
    }

    function handleAccessibilityAction(event: AccessibilityActionEvent) {
      if (event.nativeEvent.actionName == 'increment') {
        step(1)
        return
      }

      step(-1)
    }

    return (
      <View
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityLabel={name}
        {...describeSpokenPlace({
          place: slot,
          placeCount: slotCount,
          words: written,
        })}
        accessible={true}
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        role="slider"
        style={[
          styles.grip,
          part == 'first' && styles.startGrip,
          part == 'last' && styles.endGrip,
          part == 'both' && styles.middleGrip,
        ]}
        tabIndex={0}
      >
        {part != 'both' && <View style={styles.gripMark} />}
      </View>
    )
  }

  const barsPath = writeStripPath({ amounts, slotCount, width })
  const firstLabel = labels[span.first] ?? ''
  const lastLabel = labels[span.last] ?? ''
  const frameWidth = Animated.subtract(endPlace, startPlace)

  return (
    <BackSwipeHold>
      <View {...frameTouches}>
        <View {...pictureTouches} style={[styles.strip, { width }]}>
          <View aria-hidden={true} style={[styles.bars, styles.quietBars]}>
            <StripBars
              color={design.mutedForeground}
              isRightToLeft={isRightToLeft}
              path={barsPath}
              width={width}
            />
          </View>

          <Animated.View
            pointerEvents={FRAME_TOUCHES}
            style={[styles.frame, { start: startPlace, width: frameWidth }]}
          >
            <View aria-hidden={true} style={styles.lens}>
              <Animated.View
                style={[
                  styles.shownBars,
                  { width, start: Animated.multiply(startPlace, -1) },
                ]}
              >
                <StripBars
                  color={design.primaryInk}
                  isRightToLeft={isRightToLeft}
                  path={barsPath}
                  width={width}
                />
              </Animated.View>
            </View>

            {drawGrip({
              part: 'both',
              name: words.span,
              slot: span.first,
              written: `${firstLabel} - ${lastLabel}`,
            })}
            {drawGrip({
              part: 'first',
              name: words.spanStart,
              slot: span.first,
              written: firstLabel,
            })}
            {drawGrip({
              part: 'last',
              name: words.spanEnd,
              slot: span.last,
              written: lastLabel,
            })}
          </Animated.View>
        </View>
      </View>
    </BackSwipeHold>
  )
}

interface StripBarsProps {
  path: string
  color: string
  width: number
  isRightToLeft: boolean
}

function StripBars({ path, color, width, isRightToLeft }: StripBarsProps) {
  return (
    <View style={isRightToLeft && mirror.mirrored}>
      <Svg height={BARS_HEIGHT} width={width}>
        <Path d={path} fill={color} />
      </Svg>
    </View>
  )
}

const mirror = StyleSheet.create({
  mirrored: {
    transform: [{ scaleX: -1 }],
  },
})

function takeTouch() {
  return true
}

interface StripRequest {
  amounts: SeriesAmounts
  slotCount: number
  width: number
}

// Everything of one place in one bar, losses below the line of zero.
function writeStripPath({ amounts, slotCount, width }: StripRequest): string {
  const stacks = listStacks(amounts, slotCount)
  const { lowest, highest } = readBarsRange({
    amounts,
    shownWindow: { first: 0, count: slotCount },
    isStacked: true,
  })

  // Only zeros and unknown amounts have no bars.
  if (lowest == highest) {
    return ''
  }

  const pointsPerAmount = BARS_HEIGHT / (highest - lowest)
  const slotWidth = width / slotCount
  const barWidth = Math.min(WIDEST_STRIP_BAR, Math.max(1, slotWidth * 0.6))

  const boxes = stacks.map(function writeStack({ above, below }, slot) {
    return writeBox({
      x: slotWidth * slot + (slotWidth - barWidth) / 2,
      y: (highest - above) * pointsPerAmount,
      width: barWidth,
      height: (above - below) * pointsPerAmount,
    })
  })

  return boxes.join(' ')
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    strip: {
      height: STRIP_HEIGHT,
      justifyContent: 'center',
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    bars: {
      height: BARS_HEIGHT,
      pointerEvents: 'none',
    },
    quietBars: {
      opacity: QUIET_STRENGTH,
    },
    frame: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      borderWidth: FRAME_LINE,
      borderColor: design.primaryInk,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      pointerEvents: 'none',
    },
    lens: {
      position: 'absolute',
      top: -FRAME_LINE,
      bottom: -FRAME_LINE,
      start: -FRAME_LINE,
      end: -FRAME_LINE,
      overflow: 'hidden',
      justifyContent: 'center',
    },
    shownBars: {
      position: 'absolute',
      height: BARS_HEIGHT,
    },
    grip: {
      position: 'absolute',
      top: -FRAME_LINE,
      bottom: -FRAME_LINE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    startGrip: {
      start: -GRIP_WIDTH / 2,
      width: GRIP_WIDTH,
    },
    endGrip: {
      end: -GRIP_WIDTH / 2,
      width: GRIP_WIDTH,
    },
    middleGrip: {
      start: 0,
      end: 0,
    },
    gripMark: {
      width: 10,
      height: 22,
      borderWidth: FRAME_LINE,
      borderColor: design.primaryInk,
      borderRadius: 5,
      backgroundColor: design.background,
    },
  })

  return styles
}

prepareStyles(createStyles)
