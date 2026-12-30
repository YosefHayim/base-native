import { useEffect } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Circle, G } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useFadeScale, useReducedMotion } from '../hooks/use-reduced-motion'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { formatClockTime } from './candle-timer-clock'
import { IntervalTimerArc } from './interval-timer-arc'
import {
  type IntervalPlace,
  readMillisecondsToNextSecond,
  readRingShare,
} from './interval-timer-plan'

interface IntervalTimerFaceProps {
  side: number
  place: IntervalPlace
  // Seconds of the whole workout.
  total: number
  isRunning: boolean
  name: string
  line: string
  numberEffect: NumberEffect | undefined
}

// Read from the other side of the room: the disc is solid while you work, and
// empty while you rest.
export function IntervalTimerFace({
  side,
  place,
  total,
  isRunning,
  name,
  line,
  numberEffect,
}: IntervalTimerFaceProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const fadeScale = useFadeScale()
  const isMotionReduced = useReducedMotion()
  const isWork = place.step?.kind == 'work'
  const lineWidth = Math.round(side * LINE_SHARE)
  const middle = side / 2
  const discSide = side - (lineWidth + side * GAP_SHARE) * 2

  const solidness = useAnimatedValue(Number(isWork))

  useEffect(
    function fillDisc() {
      Animated.timing(solidness, {
        toValue: Number(isWork),
        duration: FADE_MILLISECONDS * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [fadeScale, isWork, solidness],
  )

  const untilNextSecond = readMillisecondsToNextSecond(place.secondsLeft)
  let ringSeconds = place.secondsLeft
  let ringMilliseconds = SETTLE_MILLISECONDS

  // A running ring is always on its way to where the next second finds it.
  if (isRunning) {
    ringSeconds = place.secondsLeft - untilNextSecond / 1000
    ringMilliseconds = untilNextSecond
  }

  if (isMotionReduced) {
    ringMilliseconds = 0
  }

  let time = writeTime(place.secondsLeft)

  // At the end it shows how long it was.
  if (place.isFinished) {
    time = formatClockTime(total)
  }

  const discPlace = {
    width: discSide,
    height: discSide,
    borderRadius: discSide / 2,
  }
  const timeSize = readTimeSize(time, side)

  return (
    <View style={{ width: side, height: side }}>
      <Svg height={side} viewBox={`0 0 ${side} ${side}`} width={side}>
        <Circle
          cx={middle}
          cy={middle}
          fill="none"
          r={middle - lineWidth / 2}
          stroke={design.secondary}
          strokeWidth={lineWidth}
        />
        <G transform={turnToTop(middle, isWork)}>
          <IntervalTimerArc
            color={design.primary}
            lineWidth={lineWidth}
            middle={middle}
            milliseconds={ringMilliseconds}
            radius={middle - lineWidth / 2}
            share={readRingShare(place.step, ringSeconds)}
          />
        </G>
      </Svg>

      <View style={styles.center}>
        <Animated.View
          style={[styles.disc, discPlace, { opacity: solidness }]}
        />

        <View style={[styles.words, { width: discSide * 0.86 }]}>
          <Text
            numberOfLines={1}
            style={[styles.name, isWork && styles.nameOnDisc]}
          >
            {name}
          </Text>
          <MovingNumber
            effect={numberEffect}
            style={[styles.time, timeSize, isWork && styles.nameOnDisc]}
          >
            {time}
          </MovingNumber>
          <Text
            numberOfLines={1}
            style={[styles.line, isWork && styles.lineOnDisc]}
          >
            {line}
          </Text>
        </View>
      </View>
    </View>
  )
}

const LINE_SHARE = 0.05
const GAP_SHARE = 0.03
const FADE_MILLISECONDS = 220
const SETTLE_MILLISECONDS = 160
const MINUTE = 60

// Under a minute the seconds stand alone, as large as they can be.
function writeTime(secondsLeft: number): string {
  const wholeSeconds = Math.ceil(secondsLeft)

  if (wholeSeconds < MINUTE) {
    return String(wholeSeconds)
  }

  return formatClockTime(wholeSeconds)
}

function readTimeSize(time: string, side: number) {
  let fontSize = side * 0.36

  if (time.length > 2) {
    fontSize = side * 0.24
  }

  return { fontSize, lineHeight: side * 0.38 }
}

// A stroke starts at the right. Work runs empty and rest fills up, both the way
// a clock goes.
function turnToTop(middle: number, isWork: boolean): string {
  if (isWork) {
    return `translate(${middle * 2}, 0) scale(-1, 1) rotate(-90, ${middle}, ${middle})`
  }

  return `rotate(-90, ${middle}, ${middle})`
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    center: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    disc: {
      position: 'absolute',
      backgroundColor: design.primary,
    },
    words: {
      alignItems: 'center',
    },
    name: {
      color: design.foreground,
      fontSize: 20,
      lineHeight: 26,
      fontWeight: '600',
      letterSpacing: -0.3,
      textAlign: 'center',
    },
    nameOnDisc: {
      color: design.primaryForeground,
    },
    time: {
      color: design.foreground,
      fontWeight: '600',
      letterSpacing: -3,
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
    },
    line: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 20,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    lineOnDisc: {
      color: design.primaryForeground,
      opacity: 0.72,
    },
  })

  return styles
}

prepareStyles(createStyles)
