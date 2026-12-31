// How a spinner turns and what a screen reader hears. How it looks is in
// spinner.tsx.
import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'

import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useSharedWords } from '../../hooks/use-words'
import { EndlessMove } from '../../motion/endless-move/endless-move'
import type { MoveStop } from '../../motion/endless-move/stops'

interface SpinnerStatusProps {
  // Null says the word for loading in the language of the app.
  label: string | null
  style?: StyleProp<ViewStyle>
  children: ReactNode
}

interface TurningArcProps {
  side: number
  strokeWidth: number
  color: string
  trackColor: string
}

interface HalfArcProps {
  side: number
  strokeWidth: number
  color: string
  half: 'first' | 'second'
}

export function SpinnerStatus({ label, style, children }: SpinnerStatusProps) {
  const words = useSharedWords()

  return (
    <View
      accessibilityLabel={label ?? words.loading}
      accessible={true}
      role="status"
      style={style}
    >
      {children}
    </View>
  )
}

export function TurningArc({
  side,
  strokeWidth,
  color,
  trackColor,
}: TurningArcProps) {
  const isMotionReduced = useReducedMotion()
  const center = side / 2
  const radius = (side - strokeWidth) / 2
  const box = { width: side, height: side }

  const ring = (
    <Circle
      cx={center}
      cy={center}
      fill="none"
      r={radius}
      stroke={trackColor}
      strokeWidth={strokeWidth}
    />
  )

  const line = { side, strokeWidth, color }

  // With less motion a quarter turns slowly and keeps its length.
  if (isMotionReduced) {
    return (
      <EndlessMove stops={calmTurn} style={box}>
        <Svg height={side} width={side}>
          {ring}
          <Path
            d={`M${center} ${center - radius} a${radius} ${radius} 0 0 1 ${radius} ${radius}`}
            fill="none"
            stroke={color}
            strokeLinecap="round"
            strokeWidth={strokeWidth}
          />
        </Svg>
      </EndlessMove>
    )
  }

  return (
    <EndlessMove stops={turn} style={box}>
      <Svg height={side} width={side}>
        {ring}
        <Circle
          cx={center}
          cy={center - radius}
          fill={color}
          r={strokeWidth / 2}
        />
      </Svg>
      <HalfArc {...line} half="first" />
      <HalfArc {...line} half="second" />
    </EndlessMove>
  )
}

// The arc grows by turning two half circles into view, each behind a window
// over its own half. A turn runs without JavaScript, the length of a line not.
function HalfArc({ side, strokeWidth, color, half }: HalfArcProps) {
  const radius = (side - strokeWidth) / 2
  const { start, end, sweepsRight, tipDirection, stops } = halves[half]

  // The second window reaches one pixel over the first, so no gap shows there.
  const windowStart = start * side
  const windowEnd = Math.min(end * side + 1, side)
  const windowPlace = { left: windowStart, width: windowEnd - windowStart }
  const arcPlace = { left: -windowStart, width: side, height: side }

  return (
    <View style={[arcLooks.window, windowPlace]}>
      <EndlessMove stops={stops} style={[arcLooks.arc, arcPlace]}>
        <Svg height={side} width={side}>
          <Path
            d={`M${side / 2} ${side / 2 - radius} a${radius} ${radius} 0 0 ${sweepsRight} 0 ${2 * radius}`}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Circle
            cx={side / 2}
            cy={side / 2 + radius * tipDirection}
            fill={color}
            r={strokeWidth / 2}
          />
        </Svg>
      </EndlessMove>
    </View>
  )
}

const arcLooks = StyleSheet.create({
  window: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  arc: {
    position: 'absolute',
    top: 0,
  },
})

const TURN_MILLISECONDS = 900
const CALM_TURN_MILLISECONDS = 3000

// The arc grows fast and then slower, so its first half takes far less time.
const FIRST_HALF_MILLISECONDS = 186
const SECOND_HALF_MILLISECONDS = TURN_MILLISECONDS - FIRST_HALF_MILLISECONDS

const turn: MoveStop[] = [
  { rotateDegrees: 0 },
  { rotateDegrees: 360, milliseconds: TURN_MILLISECONDS },
]

const calmTurn: MoveStop[] = [
  { rotateDegrees: 0 },
  { rotateDegrees: 360, milliseconds: CALM_TURN_MILLISECONDS },
]

const firstHalfStops: MoveStop[] = [
  { rotateDegrees: -180 },
  {
    rotateDegrees: 0,
    milliseconds: FIRST_HALF_MILLISECONDS,
    curve: 'cubicOutBeginning',
  },
  { rotateDegrees: 0, milliseconds: SECOND_HALF_MILLISECONDS },
]

const secondHalfStops: MoveStop[] = [
  { rotateDegrees: -180, opacity: 0 },
  { rotateDegrees: -180, opacity: 0, milliseconds: FIRST_HALF_MILLISECONDS },
  { rotateDegrees: -180, opacity: 1 },
  {
    rotateDegrees: 0,
    opacity: 1,
    milliseconds: SECOND_HALF_MILLISECONDS,
    curve: 'cubicOut',
  },
]

// The first half is on the right and ends in a round tip at the bottom, the
// second on the left with its tip at the top. Start and end are shares of the
// width.
const halves = {
  first: {
    start: 0.5,
    end: 1,
    sweepsRight: 1,
    tipDirection: 1,
    stops: firstHalfStops,
  },
  second: {
    start: 0,
    end: 0.5,
    sweepsRight: 0,
    tipDirection: -1,
    stops: secondHalfStops,
  },
}
