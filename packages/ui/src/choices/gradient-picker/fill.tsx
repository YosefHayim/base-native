import { useId } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

import {
  type Gradient,
  layThread,
  sortBeads,
  type Thread,
} from './gradient-picker-beads'

interface GradientFillProps {
  value: Gradient
  style?: StyleProp<ViewStyle>
}

interface GradientDrawingProps {
  value: Gradient
  thread: Thread
}

const EDGE_TO_EDGE = 1

// The finished gradient, for a card, a cover or a whole screen.
export function GradientFill({ value, style }: GradientFillProps) {
  const thread = layThread(value, EDGE_TO_EDGE)

  return (
    <View pointerEvents="none" style={[styles.fill, style]}>
      <GradientDrawing thread={thread} value={value} />
    </View>
  )
}

export function GradientDrawing({ value, thread }: GradientDrawingProps) {
  const paintId = useId()

  return (
    <Svg height="100%" width="100%">
      <Defs>
        <Paint id={paintId} thread={thread} value={value} />
      </Defs>
      <Rect fill={`url(#${paintId})`} height="100%" width="100%" />
    </Svg>
  )
}

interface PaintProps extends GradientDrawingProps {
  id: string
}

function Paint({ id, value, thread }: PaintProps) {
  const { start, end } = thread

  const stops = sortBeads(value.beads).map(function showStop(bead) {
    return <Stop key={bead.id} offset={bead.place} stopColor={bead.color} />
  })

  if (value.shape == 'round') {
    return (
      <RadialGradient
        cx={writeShare(start.x)}
        cy={writeShare(start.y)}
        id={id}
        r={writeShare(end.x - start.x)}
      >
        {stops}
      </RadialGradient>
    )
  }

  return (
    <LinearGradient
      id={id}
      x1={writeShare(start.x)}
      x2={writeShare(end.x)}
      y1={writeShare(start.y)}
      y2={writeShare(end.y)}
    >
      {stops}
    </LinearGradient>
  )
}

function writeShare(share: number) {
  return `${share * 100}%`
}

const styles = StyleSheet.create({
  fill: {
    overflow: 'hidden',
  },
})
