import { useEffect } from 'react'
import { Animated, View } from 'react-native'
import Svg, { Circle, G } from 'react-native-svg'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useFadeScale, useReducedMotion } from '../hooks/use-reduced-motion'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { formatClockTime } from './candle-timer-clock'
import { IntervalTimerArc } from './interval-timer-arc'
import type { IntervalTimerLooks } from './interval-timer-parts'
import {
  type IntervalPlace,
  readMillisecondsToNextSecond,
  readRingShare,
} from './interval-timer-plan'
import { SECONDS_IN_MINUTE } from './time-units'

interface IntervalTimerFaceProps {
  side: number
  place: IntervalPlace
  // Seconds of the whole workout.
  total: number
  isRunning: boolean
  name: string
  line: string
  numberEffect: NumberEffect | undefined
  looks: IntervalTimerLooks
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
  looks: styles,
}: IntervalTimerFaceProps) {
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
          stroke={styles.ringTrack.color}
          strokeWidth={lineWidth}
        />
        <G transform={turnToTop(middle, isWork)}>
          <IntervalTimerArc
            color={styles.ring.color}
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

        <View style={[styles.faceWords, { width: discSide * 0.86 }]}>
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

// Under a minute the seconds stand alone, as large as they can be.
function writeTime(secondsLeft: number): string {
  const wholeSeconds = Math.ceil(secondsLeft)

  if (wholeSeconds < SECONDS_IN_MINUTE) {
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
