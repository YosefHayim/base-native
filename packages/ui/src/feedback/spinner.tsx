import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useSharedWords } from '../hooks/use-words'
import { EndlessMove } from '../motion/endless-move'
import type { MoveStop } from '../motion/endless-move-stops'
import { Entrance, type EntrancePreset } from '../motion/entrance'

export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl'

interface SpinnerProps {
  size?: SpinnerSize
  label?: string | null
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TurningArcProps {
  size: SpinnerSize
}

interface HalfArcProps {
  side: number
  half: 'first' | 'second'
}

export function Spinner({
  size = 'md',
  label = null,
  style,
  entrance,
}: SpinnerProps) {
  const looks = useLooks(describeLooks)
  const words = useSharedWords()
  const isLabelMissing = label == null

  if (isLabelMissing) {
    return (
      <Entrance preset={entrance} style={[pickSpinnerBox(size), style]}>
        <View
          accessibilityLabel={words.loading}
          accessible={true}
          role="status"
        >
          <TurningArc size={size} />
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <View
        accessibilityLabel={label}
        accessible={true}
        role="status"
        style={[looks.beside, style]}
      >
        <TurningArc size={size} />

        <Text style={looks.label}>{label}</Text>
      </View>
    </Entrance>
  )
}

function TurningArc({ size }: TurningArcProps) {
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const side = readSpinnerSide(size)
  const center = side / 2
  const radius = findRadius(side)

  const ring = (
    <Circle
      cx={center}
      cy={center}
      fill="none"
      r={radius}
      stroke={design.border}
      strokeWidth={spinnerStroke}
    />
  )

  // With less motion a quarter turns slowly and keeps its length.
  if (isMotionReduced) {
    return (
      <EndlessMove stops={calmTurn} style={pickSpinnerBox(size)}>
        <Svg height={side} width={side}>
          {ring}
          <Path
            d={`M${center} ${center - radius} a${radius} ${radius} 0 0 1 ${radius} ${radius}`}
            fill="none"
            stroke={design.foreground}
            strokeLinecap="round"
            strokeWidth={spinnerStroke}
          />
        </Svg>
      </EndlessMove>
    )
  }

  return (
    <EndlessMove stops={turn} style={pickSpinnerBox(size)}>
      <Svg height={side} width={side}>
        {ring}
        <Circle
          cx={center}
          cy={center - radius}
          fill={design.foreground}
          r={spinnerStroke / 2}
        />
      </Svg>
      <HalfArc half="first" side={side} />
      <HalfArc half="second" side={side} />
    </EndlessMove>
  )
}

// The arc grows by turning two half circles into view, each behind a window
// over its own half. A turn runs without JavaScript, the length of a line not.
function HalfArc({ side, half }: HalfArcProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const radius = findRadius(side)
  const { start, end, sweepsRight, tipDirection, stops } = halves[half]

  // The second window reaches one pixel over the first, so no gap shows there.
  const windowStart = start * side
  const windowEnd = Math.min(end * side + 1, side)
  const windowPlace = { left: windowStart, width: windowEnd - windowStart }
  const arcPlace = { left: -windowStart, width: side, height: side }

  return (
    <View style={[looks.window, windowPlace]}>
      <EndlessMove stops={stops} style={[looks.arc, arcPlace]}>
        <Svg height={side} width={side}>
          <Path
            d={`M${side / 2} ${side / 2 - radius} a${radius} ${radius} 0 0 ${sweepsRight} 0 ${2 * radius}`}
            fill="none"
            stroke={design.foreground}
            strokeWidth={spinnerStroke}
          />
          <Circle
            cx={side / 2}
            cy={side / 2 + radius * tipDirection}
            fill={design.foreground}
            r={spinnerStroke / 2}
          />
        </Svg>
      </EndlessMove>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    beside: {
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexDirection: 'row',
      gap: design.actionGap,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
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

  return looks
}

function findRadius(side: number): number {
  return (side - spinnerStroke) / 2
}

export function readSpinnerSide(size: SpinnerSize): number {
  switch (size) {
    case 'sm':
      return SPINNER_SMALL_SIZE

    case 'md':
      return SPINNER_DEFAULT_SIZE

    case 'lg':
      return SPINNER_LARGE_SIZE

    case 'xl':
      return SPINNER_EXTRA_LARGE_SIZE
  }
}

export function pickSpinnerBox(size: SpinnerSize): ViewStyle {
  const side = readSpinnerSide(size)

  return {
    width: side,
    height: side,
  }
}

const SPINNER_SMALL_SIZE = 12
const SPINNER_DEFAULT_SIZE = 16
const SPINNER_LARGE_SIZE = 24
const SPINNER_EXTRA_LARGE_SIZE = 32
const TURN_MILLISECONDS = 900
const CALM_TURN_MILLISECONDS = 3000
const spinnerStroke = 2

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

prepareLooks(describeLooks)
