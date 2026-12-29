import { useId } from 'react'
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg'

import { useDesign } from '../design/design-provider'

interface WheelDrawingProps {
  side: number
  turn: number
  // From 0 to 100, or null while there is nothing to show.
  percent: number | null
}

interface ButtonDrawingProps {
  side: number
}

interface LightProps {
  id: string
  top: { color: string; strength: number }
  bottom: { color: string; strength: number }
}

export function ShutterWheelDrawing({
  side,
  turn,
  percent,
}: WheelDrawingProps) {
  const design = useDesign()
  // A paint address breaks on the colons that useId puts in.
  const drawingId = useId().replaceAll(':', '')
  const edgeLightId = `shutter-wheel-edge-${drawingId}`
  const faceLightId = `shutter-wheel-face-${drawingId}`
  const lipLightId = `shutter-wheel-lip-${drawingId}`

  return (
    <Svg height={side} viewBox={`0 0 ${VIEW_SIDE} ${VIEW_SIDE}`} width={side}>
      <Defs>
        <Light
          bottom={{ color: SHADE, strength: 0.24 }}
          id={edgeLightId}
          top={{ color: LIGHT, strength: 0.3 }}
        />
        <Light
          bottom={{ color: SHADE, strength: 0.07 }}
          id={faceLightId}
          top={{ color: LIGHT, strength: 0.4 }}
        />
        <Light
          bottom={{ color: LIGHT, strength: 0.6 }}
          id={lipLightId}
          top={{ color: SHADE, strength: 0.3 }}
        />
      </Defs>

      <Circle cx={CENTER} cy={CENTER} fill={design.secondary} r={EDGE_RADIUS} />
      <G
        transform={`rotate(${Math.round(-turn * 100) / 100}, ${CENTER}, ${CENTER})`}
      >
        <Path
          d={GRIP_LINES}
          stroke={design.foreground}
          strokeLinecap="round"
          strokeOpacity={0.3}
          strokeWidth={1.6}
        />
      </G>
      <Circle
        cx={CENTER}
        cy={CENTER}
        fill={`url(#${edgeLightId})`}
        r={EDGE_RADIUS}
        stroke={design.foreground}
        strokeOpacity={0.14}
        strokeWidth={1}
      />

      <Circle cx={CENTER} cy={CENTER} fill={design.secondary} r={FACE_RADIUS} />
      <Circle
        cx={CENTER}
        cy={CENTER}
        fill={`url(#${faceLightId})`}
        fillOpacity={0.5}
        r={FACE_RADIUS}
        stroke={design.foreground}
        strokeOpacity={0.1}
        strokeWidth={1}
      />

      <Circle
        cx={CENTER}
        cy={CENTER}
        fill={design.card}
        r={WELL_RADIUS}
        stroke={`url(#${lipLightId})`}
        strokeWidth={1.5}
      />
      <Circle
        cx={CENTER}
        cy={CENTER}
        fill="none"
        r={TRACK_RADIUS}
        stroke={design.switchTrack}
        strokeOpacity={0.6}
        strokeWidth={TRACK_WIDTH}
      />
      {percent != null && percent > 0 && (
        <Circle
          cx={CENTER}
          cy={CENTER}
          fill="none"
          r={TRACK_RADIUS}
          stroke={design.primary}
          strokeDasharray={`${(TRACK_LENGTH * percent) / 100} ${TRACK_LENGTH}`}
          strokeLinecap="round"
          strokeWidth={TRACK_WIDTH}
          transform={`rotate(-90, ${CENTER}, ${CENTER})`}
        />
      )}

      <Path d={POINTER} fill={design.primary} />
    </Svg>
  )
}

export function ShutterButtonDrawing({ side }: ButtonDrawingProps) {
  const design = useDesign()
  const drawingId = useId().replaceAll(':', '')
  const domeLightId = `shutter-button-dome-${drawingId}`
  const dishLightId = `shutter-button-dish-${drawingId}`

  return (
    <Svg height={side} viewBox="0 0 100 100" width={side}>
      <Defs>
        <Light
          bottom={{ color: SHADE, strength: 0.3 }}
          id={domeLightId}
          top={{ color: LIGHT, strength: 0.34 }}
        />
        <Light
          bottom={{ color: LIGHT, strength: 0.16 }}
          id={dishLightId}
          top={{ color: SHADE, strength: 0.18 }}
        />
      </Defs>

      <Circle cx={50} cy={50} fill={design.primary} r={49.5} />
      <Circle cx={50} cy={50} fill={`url(#${domeLightId})`} r={49.5} />
      <Circle cx={50} cy={50} fill={design.primary} r={45} />
      <Circle cx={50} cy={50} fill={`url(#${dishLightId})`} r={45} />
    </Svg>
  )
}

function Light({ id, top, bottom }: LightProps) {
  return (
    <LinearGradient id={id} x1="0" x2="0" y1="0" y2="1">
      <Stop offset="0" stopColor={top.color} stopOpacity={top.strength} />
      <Stop offset="1" stopColor={bottom.color} stopOpacity={bottom.strength} />
    </LinearGradient>
  )
}

// The drawing is made on a square of 248 and scaled to the size of the wheel.
const VIEW_SIDE = 248
const CENTER = VIEW_SIDE / 2
const EDGE_RADIUS = 122
const FACE_RADIUS = 111
const WELL_RADIUS = 74
const TRACK_RADIUS = 68
const TRACK_WIDTH = 4
const TRACK_LENGTH = TRACK_RADIUS * 2 * Math.PI
const BUTTON_RADIUS = 61
const MARK_RADIUS = 91
const GRIP_LINE_COUNT = 90

export const BUTTON_SHARE = (BUTTON_RADIUS * 2) / VIEW_SIDE
export const MARK_SHARE = MARK_RADIUS / VIEW_SIDE

// Light and shade are the same in every design: they only make its colors
// lighter or darker.
const LIGHT = '#ffffff'
const SHADE = '#000000'

// Stands still above the chosen value, on the rim that turns below it.
const POINTER = `M${CENTER - 6} 3h12l-4.600 11.400a1.500 1.500 0 0 1-2.800 0z`

const GRIP_LINES = writeGripLines()

function writeGripLines(): string {
  const lines = Array.from(
    { length: GRIP_LINE_COUNT },
    function writeLine(_, position) {
      const radians = (position / GRIP_LINE_COUNT) * Math.PI * 2
      const across = Math.sin(radians)
      const up = Math.cos(radians)

      const startX = roundForPath(CENTER + across * (FACE_RADIUS + 3))
      const startY = roundForPath(CENTER - up * (FACE_RADIUS + 3))
      const endX = roundForPath(CENTER + across * (EDGE_RADIUS - 2))
      const endY = roundForPath(CENTER - up * (EDGE_RADIUS - 2))

      return `M${startX} ${startY}L${endX} ${endY}`
    },
  )

  return lines.join('')
}

// The server and the browser differ in the last decimals, and pages must match.
function roundForPath(amount: number): number {
  return Math.round(amount * 100) / 100
}
