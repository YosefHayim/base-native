import { useId } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { SHADE } from '../design/light-and-shade'
import { STAMP_FORMS } from './passport-stamps-drawing'
import type { StampShape } from './passport-stamps-rules'

interface StampToolProps {
  // 0 is high above the paper, 1 pressed on it and 2 high above it again.
  way: Animated.Value
  shape: StampShape
  ink: string
  turn: number
}

const WAY = [0, 0.75, 1, 1.25, 2]

// The rubber stamp itself, seen from above and a little from the front: its
// plate has the shape of the stamp, and the grip stands up from it.
export function StampTool({ way, shape, ink, turn }: StampToolProps) {
  const design = useDesign()
  const drawingId = `tool-${useId().replaceAll(':', '')}`
  const { outside, inside } = STAMP_FORMS[shape]
  const lying = `rotate(${turn} 60 60)`

  const shadowMovement = {
    opacity: way.interpolate({
      inputRange: WAY,
      outputRange: [0, 0.16, 0.34, 0.16, 0],
    }),
    transform: [
      {
        translateY: way.interpolate({
          inputRange: WAY,
          outputRange: [46, 16, 3, 16, 46],
        }),
      },
      {
        scale: way.interpolate({
          inputRange: WAY,
          outputRange: [1.3, 1.1, 1.02, 1.1, 1.3],
        }),
      },
    ],
  }

  const toolMovement = {
    opacity: way.interpolate({
      inputRange: [0, 0.3, 1.6, 2],
      outputRange: [0, 1, 1, 0],
    }),
    transform: [
      {
        translateY: way.interpolate({
          inputRange: WAY,
          outputRange: [-130, -44, 0, -44, -130],
        }),
      },
      {
        rotate: way.interpolate({
          inputRange: WAY,
          outputRange: ['7deg', '2deg', '0deg', '-1deg', '-7deg'],
        }),
      },
      {
        scale: way.interpolate({
          inputRange: WAY,
          outputRange: [1.16, 1.06, 1, 1.06, 1.16],
        }),
      },
    ],
  }

  return (
    <View aria-hidden style={styles.tool}>
      <Animated.View style={[styles.shadow, shadowMovement]}>
        <Svg height="100%" viewBox="0 0 120 120" width="100%">
          {SOFT_EDGES.map(function drawSoftEdge(edge) {
            return (
              <Path
                d={outside}
                fill={SHADE}
                key={edge}
                opacity={0.4}
                stroke={SHADE}
                strokeLinejoin="round"
                strokeWidth={edge}
                transform={`translate(12 12) scale(0.8) ${lying}`}
              />
            )
          })}
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.body, toolMovement]}>
        <Svg height="100%" viewBox="0 -120 120 240" width="100%">
          <Defs>
            <LinearGradient
              id={`${drawingId}-wood`}
              x1="0"
              x2="1"
              y1="0"
              y2="1"
            >
              <Stop offset={0} stopColor={WOOD_IN_LIGHT} />
              <Stop offset={1} stopColor={WOOD} />
            </LinearGradient>
            <LinearGradient
              id={`${drawingId}-round`}
              x1="0"
              x2="1"
              y1="0"
              y2="0"
            >
              <Stop offset={0} stopColor={SHADE} stopOpacity={0.32} />
              <Stop offset={0.3} stopColor={SHINE} stopOpacity={0.34} />
              <Stop offset={0.55} stopColor={SHADE} stopOpacity={0} />
              <Stop offset={1} stopColor={SHADE} stopOpacity={0.45} />
            </LinearGradient>
          </Defs>

          {PLATE_LAYERS.map(function drawLayer({ up, color }) {
            return (
              <Path
                d={outside}
                fill={color}
                key={up}
                stroke={color}
                strokeLinejoin="round"
                strokeWidth={3}
                transform={`translate(0 ${-up}) ${lying}`}
              />
            )
          })}

          <Path
            d={outside}
            fill={`url(#${drawingId}-wood)`}
            stroke={WOOD_EDGE}
            strokeLinejoin="round"
            strokeWidth={1}
            transform={`translate(0 -15) ${lying}`}
          />
          <Path
            d={inside}
            fill="none"
            opacity={0.75}
            stroke={ink}
            strokeLinejoin="round"
            strokeWidth={1.4}
            transform={`translate(0 -15) ${lying}`}
          />

          <Ellipse cx={64} cy={52} fill={SHADE} opacity={0.24} rx={25} ry={9} />
          <Path d={GRIP} fill={design.primary} />
          <Path d={GRIP} fill={`url(#${drawingId}-round)`} />
          <Ellipse
            cx={53}
            cy={-43}
            fill={SHINE}
            opacity={0.5}
            rx={5.5}
            ry={3.6}
            transform="rotate(-32 53 -43)"
          />
        </Svg>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  tool: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'none',
  },
  shadow: {
    ...StyleSheet.absoluteFill,
  },
  // Twice as high as the stamp, because the grip stands up from it.
  body: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    width: '100%',
    height: '200%',
  },
})

// Wood and rubber look the same in every design. The grip has its color.
const WOOD_IN_LIGHT = '#ecc995'
const WOOD = '#cf9f62'
const WOOD_EDGE = '#f3d9b1'
const WOOD_IN_SHADE = '#9a6b38'
const RUBBER = '#33323a'
const SHINE = '#ffffff'

// A shadow in layers, each a little wider, looks soft on every phone.
const SOFT_EDGES = [2, 8, 14, 20]

const PLATE_LAYERS = [
  { up: 0, color: RUBBER },
  { up: 2, color: RUBBER },
  { up: 4, color: WOOD_IN_SHADE },
  { up: 7, color: WOOD_IN_SHADE },
  { up: 10, color: WOOD_IN_SHADE },
  { up: 13, color: WOOD_IN_SHADE },
]

const GRIP =
  'M42 45C43 35 54 32 53 16C52 2 40-8 40-29A20 20 0 0 1 80-29C80-8 68 2 67 16C66 32 77 35 78 45A18 6.500 0 0 1 42 45Z'
