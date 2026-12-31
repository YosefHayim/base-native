import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Platform,
  type PointerEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { glideEase } from '../../hooks/use-glide'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import { writeKnownAmount } from './amounts'
import { placeBesideLine, readRoom } from './places'
import {
  type ChartAxis,
  type ChartSeries,
  type PlotSize,
  readSlotAt,
  readSlotCenter,
} from './scale'
import { ChartSwatch } from './swatch'

export type FormatValue = (amount: number) => string

interface ReadingAreaProps {
  axis: ChartAxis
  size: PlotSize
  slotCount: number
  isRightToLeft: boolean
  onSlotChange: (slot: number | null) => void
}

interface ChartReadingProps {
  series: readonly ChartSeries[]
  // The place that is being read, or null when nobody reads.
  slot: number | null
  slotCount: number
  axis: ChartAxis
  size: PlotSize
  formatValue: FormatValue
  isLine?: boolean
  // Without it only the line is drawn, for a chart whose legend has the values.
  hasLabel?: boolean
}

// Over the row of names, which it repeats, so it covers less of the drawing.
const LABEL_RISE = 27
const FADE_MILLISECONDS = 140
// After the finger lifts, so a short tap leaves time to read.
const LINGER_MILLISECONDS = 1800

// Listens without taking the touch, so the page under a finger still scrolls
// and a card around the chart can still be pressed.
export function ReadingArea({
  axis,
  size,
  slotCount,
  isRightToLeft,
  onSlotChange,
}: ReadingAreaProps) {
  const lingering = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(function forgetWhenGone() {
    return function stopLingering() {
      clearTimeout(lingering.current)
    }
  }, [])

  function readAt(across: number, down: number) {
    clearTimeout(lingering.current)

    let place = across

    if (isRightToLeft) {
      place = size.width - across
    }

    if (axis == 'horizontal') {
      place = down
    }

    onSlotChange(readSlotAt(place, readRoom(axis, size), slotCount))
  }

  function stopReading() {
    clearTimeout(lingering.current)
    onSlotChange(null)
  }

  function stopReadingSoon() {
    clearTimeout(lingering.current)
    lingering.current = setTimeout(stopReading, LINGER_MILLISECONDS)
  }

  function followPointer({ nativeEvent }: PointerEvent) {
    readAt(nativeEvent.offsetX, nativeEvent.offsetY)
  }

  function leavePointer({ nativeEvent }: PointerEvent) {
    if (nativeEvent.pointerType == 'touch') {
      stopReadingSoon()
      return
    }

    stopReading()
  }

  function followTouch({ nativeEvent }: GestureResponderEvent) {
    readAt(nativeEvent.locationX, nativeEvent.locationY)
  }

  const pointerMoves = {
    onPointerDown: followPointer,
    onPointerMove: followPointer,
    onPointerLeave: leavePointer,
    onPointerCancel: stopReading,
  }

  const touchMoves = {
    onTouchStart: followTouch,
    onTouchMove: followTouch,
    onTouchEnd: stopReadingSoon,
    onTouchCancel: stopReading,
  }

  return (
    <View
      style={[StyleSheet.absoluteFill, area.touch]}
      {...(Platform.OS == 'web' && pointerMoves)}
      {...(Platform.OS != 'web' && touchMoves)}
    />
  )
}

const area = StyleSheet.create({
  touch: scrollsUpAndDown,
})

export function ChartReadingMark({
  series,
  slot,
  slotCount,
  axis,
  size,
  formatValue,
  isLine = false,
  hasLabel = true,
}: ChartReadingProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const isReading = slot != null
  const [lastSlot, setLastSlot] = useState(0)
  const [labelSize, setLabelSize] = useState({ width: 0, height: 0 })
  const strength = useAnimatedValue(0)

  // The words stay while the label fades away.
  if (slot != null && slot != lastSlot) {
    setLastSlot(slot)
  }

  useEffect(
    function showOrHide() {
      const fading = Animated.timing(strength, {
        toValue: Number(isReading),
        duration: FADE_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      })

      fading.start()
    },
    [isReading, strength, timeScale],
  )

  function measureLabel(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setLabelSize({ width, height })
  }

  const shownSlot = Math.min(slot ?? lastSlot, slotCount - 1)
  const room = readRoom(axis, size)
  const line = readSlotCenter({ slot: shownSlot, slotCount, room })

  let linePlace: object = { top: 0, bottom: size.pad, start: line }
  let labelPlace: object = {
    top: -LABEL_RISE,
    start: placeBesideLine({ line, length: labelSize.width, room }),
  }

  if (axis == 'horizontal') {
    linePlace = { start: 0, end: 0, top: line }
    labelPlace = {
      end: 0,
      top: placeBesideLine({ line, length: labelSize.height, room }),
    }
  }

  return (
    <Animated.View
      aria-hidden={true}
      style={[StyleSheet.absoluteFill, styles.mark, { opacity: strength }]}
    >
      <View
        style={[
          styles.line,
          axis == 'vertical' && styles.uprightLine,
          axis == 'horizontal' && styles.flatLine,
          linePlace,
        ]}
      />

      {hasLabel && (
        <View onLayout={measureLabel} style={[styles.label, labelPlace]}>
          <Text numberOfLines={1} style={styles.place}>
            {readPlaceName(series, shownSlot)}
          </Text>

          {series.map(function showAmount(oneSeries, seriesIndex) {
            const reading = oneSeries.readings[shownSlot]

            if (reading == null) {
              return null
            }

            return (
              <View key={oneSeries.name} style={styles.amountRow}>
                <ChartSwatch
                  color={oneSeries.color}
                  isLine={isLine}
                  seriesIndex={seriesIndex}
                />
                <Text numberOfLines={1} style={styles.name}>
                  {oneSeries.name}
                </Text>
                <Text numberOfLines={1} style={styles.amount}>
                  {writeKnownAmount(reading.amount, formatValue)}
                </Text>
              </View>
            )
          })}
        </View>
      )}
    </Animated.View>
  )
}

function readPlaceName(series: readonly ChartSeries[], slot: number): string {
  const [firstSeries] = series

  return firstSeries?.readings[slot]?.label ?? ''
}

export function writeReading(
  series: readonly ChartSeries[],
  slot: number,
  formatValue: FormatValue,
): string {
  const amounts: string[] = []

  for (const oneSeries of series) {
    const reading = oneSeries.readings[slot]

    if (reading != null) {
      amounts.push(
        `${oneSeries.name} ${writeKnownAmount(reading.amount, formatValue)}`,
      )
    }
  }

  return `${readPlaceName(series, slot)}: ${amounts.join(', ')}`
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    mark: {
      pointerEvents: 'none',
    },
    line: {
      position: 'absolute',
      backgroundColor: design.mutedForeground,
    },
    uprightLine: {
      width: 1,
    },
    flatLine: {
      height: 1,
    },
    label: {
      position: 'absolute',
      gap: 2,
      paddingVertical: 6,
      paddingHorizontal: 8,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    place: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    amountRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    amount: {
      flexGrow: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      textAlign: 'right',
    },
  })

  return styles
}

prepareStyles(createStyles)
