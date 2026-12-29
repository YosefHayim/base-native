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
import {
  type DialScale,
  listTicks,
  readAngleChange,
  readStartAngle,
} from './dial-turn'

interface DialDrawingProps {
  scale: DialScale
  side: number
  turn: number
  swell: number
}

interface SpokeLine {
  angle: number
  fromRadius: number
  toRadius: number
}

interface LightProps {
  id: string
  top: DialLight
  bottom: DialLight
}

interface DialLight {
  color: string
  strength: number
}

export function DialDrawing({ scale, side, turn, swell }: DialDrawingProps) {
  const design = useDesign()

  // A paint address breaks on the colons that useId puts in.
  const drawingId = useId().replaceAll(':', '')
  const edgeLightId = `dial-edge-${drawingId}`
  const rimLightId = `dial-rim-${drawingId}`
  const faceLightId = `dial-face-${drawingId}`
  const lipLightId = `dial-lip-${drawingId}`

  const startAngle = readStartAngle(scale.sweep)
  const knobTurn = `rotate(${roundForPath(startAngle + turn)}, ${CENTER}, ${CENTER})`

  const ticks = listTicks(scale)
  const lastLitTurn = turn + TICK_ROOM

  const litTicks = ticks.filter(function isLit(tick) {
    return tick.turn <= lastLitTurn
  })

  const unlitTicks = ticks.filter(function isUnlit(tick) {
    return tick.turn > lastLitTurn
  })

  function writeTick(tick: (typeof ticks)[number]) {
    let restingLength = TICK_LENGTH

    if (tick.isStep) {
      restingLength = STEP_TICK_LENGTH
    }

    const turnAway = readAngleChange(turn, tick.turn)
    const rise = readRise(turnAway) * WAVE_HEIGHT * swell

    return writeSpoke({
      angle: startAngle + tick.turn,
      fromRadius: TICK_RADIUS,
      toRadius: TICK_RADIUS + restingLength + rise,
    })
  }

  return (
    <Svg height={side} viewBox={`0 0 ${VIEW_SIDE} ${VIEW_SIDE}`} width={side}>
      <Defs>
        <Light
          bottom={{ color: SHADE, strength: 0.12 }}
          id={edgeLightId}
          top={{ color: LIGHT, strength: 0.16 }}
        />
        <Light
          bottom={{ color: SHADE, strength: 0.2 }}
          id={rimLightId}
          top={{ color: LIGHT, strength: 0.55 }}
        />
        <Light
          bottom={{ color: LIGHT, strength: 0.05 }}
          id={faceLightId}
          top={{ color: SHADE, strength: 0.06 }}
        />
        <Light
          bottom={{ color: LIGHT, strength: 0.5 }}
          id={lipLightId}
          top={{ color: SHADE, strength: 0.22 }}
        />
      </Defs>

      <Path
        d={unlitTicks.map(writeTick).join('')}
        stroke={design.switchTrack}
        strokeLinecap="round"
        strokeWidth={TICK_WIDTH}
      />
      <Path
        d={litTicks.map(writeTick).join('')}
        stroke={design.primary}
        strokeLinecap="round"
        strokeWidth={TICK_WIDTH}
      />

      <Circle cx={CENTER} cy={CENTER} fill={design.secondary} r={KNOB_RADIUS} />
      <G transform={knobTurn}>
        <Path
          d={KNOB_GROOVES}
          stroke={design.foreground}
          strokeOpacity={0.22}
          strokeWidth={1}
        />
      </G>
      <Circle
        cx={CENTER}
        cy={CENTER}
        fill={`url(#${edgeLightId})`}
        r={KNOB_RADIUS}
        stroke={design.foreground}
        strokeOpacity={0.14}
        strokeWidth={1}
      />
      <Circle
        cx={CENTER}
        cy={CENTER}
        fill="none"
        r={GRIP_RADIUS - 0.5}
        stroke={`url(#${rimLightId})`}
        strokeWidth={1}
      />

      <Circle cx={CENTER} cy={CENTER} fill={design.card} r={FACE_RADIUS} />
      <Circle
        cx={CENTER}
        cy={CENTER}
        fill={design.secondary}
        fillOpacity={0.45}
        r={FACE_RADIUS}
      />
      <Circle
        cx={CENTER}
        cy={CENTER}
        fill={`url(#${faceLightId})`}
        r={FACE_RADIUS}
        stroke={`url(#${lipLightId})`}
        strokeWidth={1}
      />

      <G transform={knobTurn}>
        <Path
          d={KNOB_NOTCH}
          stroke={design.primary}
          strokeLinecap="round"
          strokeWidth={2.5}
        />
      </G>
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

// The drawing is made on a square of 236 and scaled to the size of the dial.
const VIEW_SIDE = 236
const CENTER = VIEW_SIDE / 2
const KNOB_RADIUS = 86
const GRIP_RADIUS = 81
const FACE_RADIUS = 68
const GROOVE_COUNT = 144

const TICK_RADIUS = 96
const TICK_LENGTH = 6
const STEP_TICK_LENGTH = 9
const TICK_WIDTH = 1.4
const TICK_ROOM = 0.2
const WAVE_HEIGHT = 12
const WAVE_WIDTH = 13

export const KNOB_SHARE = (KNOB_RADIUS * 2) / VIEW_SIDE
export const FACE_SHARE = (FACE_RADIUS * 2) / VIEW_SIDE

// Light and shade are the same in every design: they only make its colors
// lighter or darker.
const LIGHT = '#ffffff'
const SHADE = '#000000'

const KNOB_GROOVES = writeGrooves()

const KNOB_NOTCH = writeSpoke({
  angle: 0,
  fromRadius: FACE_RADIUS + 3,
  toRadius: GRIP_RADIUS - 2.5,
})

function writeGrooves(): string {
  const grooves = Array.from(
    { length: GROOVE_COUNT },
    function writeGroove(_, position) {
      return writeSpoke({
        angle: (position * 360) / GROOVE_COUNT,
        fromRadius: GRIP_RADIUS,
        toRadius: KNOB_RADIUS,
      })
    },
  )

  return grooves.join('')
}

// Ticks rise in a soft wave around the place the knob points at.
function readRise(turnAway: number): number {
  const distance = turnAway / WAVE_WIDTH

  return Math.exp(-distance * distance)
}

function writeSpoke({ angle, fromRadius, toRadius }: SpokeLine): string {
  const radians = (angle * Math.PI) / 180
  const across = Math.sin(radians)
  const up = Math.cos(radians)

  const startX = roundForPath(CENTER + across * fromRadius)
  const startY = roundForPath(CENTER - up * fromRadius)
  const endX = roundForPath(CENTER + across * toRadius)
  const endY = roundForPath(CENTER - up * toRadius)

  return `M${startX} ${startY}L${endX} ${endY}`
}

// The server and the browser differ in the last decimals, and pages must match.
function roundForPath(amount: number): number {
  return Math.round(amount * 100) / 100
}
