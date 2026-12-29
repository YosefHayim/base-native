import { useId } from 'react'
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg'

import { useDesign } from '../design/design-provider'
import {
  BALL_SIDE,
  BIN_HEIGHT,
  BIN_WIDTH,
  MOUTH_TOP,
  type Place,
} from './toss-bin-flight'

interface PaperBallProps {
  // Balls that are turned differently don't look like copies of each other.
  turn: number
}

interface BinFrontProps {
  isOpenForThing: boolean
}

// The wires behind the balls, and the shadow on the floor.
export function BinBack() {
  const design = useDesign()

  return (
    <Svg height={BIN_HEIGHT} viewBox={BIN_BOX} width={BIN_WIDTH}>
      <Ellipse
        cx={MIDDLE}
        cy={FOOT.y + 5}
        fill={design.scrim}
        fillOpacity={0.14}
        rx={FOOT.across + 6}
        ry={6}
      />
      <Ellipse
        cx={MIDDLE}
        cy={FOOT.y}
        fill={design.secondary}
        rx={FOOT.across}
        ry={FOOT.deep}
        stroke={design.input}
        strokeWidth={1.5}
      />
      <G stroke={design.input} strokeOpacity={0.45} strokeWidth={1}>
        {BACK_WIRES.map(function drawWire(wire) {
          return <Path d={wire} key={wire} />
        })}
        {RINGS.map(function drawRing({ y, across, deep }) {
          return (
            <Path
              d={`M${MIDDLE - across} ${y}a${across} ${deep} 0 0 1 ${across * 2} 0`}
              fill="none"
              key={y}
            />
          )
        })}
      </G>
      <Path
        d={`M${MIDDLE - RIM.across} ${RIM.y}a${RIM.across} ${RIM.deep} 0 0 1 ${RIM.across * 2} 0`}
        fill="none"
        stroke={design.input}
        strokeWidth={3}
      />
    </Svg>
  )
}

// The wires in front of the balls.
export function BinFront({ isOpenForThing }: BinFrontProps) {
  const design = useDesign()
  let rimColor = design.mutedForeground

  if (isOpenForThing) {
    rimColor = design.primary
  }

  return (
    <Svg height={BIN_HEIGHT} viewBox={BIN_BOX} width={BIN_WIDTH}>
      <G stroke={design.mutedForeground} strokeOpacity={0.8} strokeWidth={1.3}>
        {FRONT_WIRES.map(function drawWire(wire) {
          return <Path d={wire} key={wire} />
        })}
        {RINGS.map(function drawRing({ y, across, deep }) {
          return (
            <Path
              d={`M${MIDDLE - across} ${y}a${across} ${deep} 0 0 0 ${across * 2} 0`}
              fill="none"
              key={y}
            />
          )
        })}
      </G>
      <Path
        d={`M${MIDDLE - FOOT.across} ${FOOT.y}a${FOOT.across} ${FOOT.deep} 0 0 0 ${FOOT.across * 2} 0`}
        fill="none"
        stroke={design.mutedForeground}
        strokeLinecap="round"
        strokeWidth={3}
      />
      <Path
        d={`M${MIDDLE - RIM.across} ${RIM.y}a${RIM.across} ${RIM.deep} 0 0 0 ${RIM.across * 2} 0`}
        fill="none"
        stroke={rimColor}
        strokeLinecap="round"
        strokeWidth={3.5}
      />
    </Svg>
  )
}

export function PaperBall({ turn }: PaperBallProps) {
  const design = useDesign()
  // A paint address breaks on the colons that useId puts in.
  const lightId = `toss-bin-ball-${useId().replaceAll(':', '')}`

  return (
    <Svg height={BALL_SIDE} viewBox="0 0 40 40" width={BALL_SIDE}>
      <Defs>
        <LinearGradient id={lightId} x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor={LIGHT} stopOpacity={0.5} />
          <Stop offset="0.45" stopColor={LIGHT} stopOpacity={0} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.24} />
        </LinearGradient>
      </Defs>

      <G transform={`rotate(${turn}, 20, 20)`}>
        <Path d={BALL_EDGE} fill={design.secondary} />
        <Path d={BALL_BRIGHT_SIDES} fill={LIGHT} fillOpacity={0.4} />
        <Path d={BALL_DARK_SIDES} fill={design.scrim} fillOpacity={0.16} />
        <Path
          d={BALL_EDGE}
          fill="none"
          stroke={design.mutedForeground}
          strokeLinejoin="round"
          strokeOpacity={0.7}
          strokeWidth={1.2}
        />
        <Path
          d={BALL_FOLDS}
          fill="none"
          stroke={design.input}
          strokeLinejoin="round"
          strokeOpacity={0.6}
          strokeWidth={0.8}
        />
      </G>
      <Path
        d="M20 3a17 17 0 1 0 0 34a17 17 0 1 0 0-34z"
        fill={`url(#${lightId})`}
        fillOpacity={0.7}
      />
    </Svg>
  )
}

// The same ball always lies the same way.
export function readBallTurn(position: number): number {
  return (position * 77) % 360
}

// Light and shade are the same in every design: they only make its colors
// lighter or darker.
const LIGHT = '#ffffff'
const SHADE = '#000000'

const BIN_BOX = `0 0 ${BIN_WIDTH} ${BIN_HEIGHT}`
const MIDDLE = BIN_WIDTH / 2
const RIM = { y: MOUTH_TOP, across: 62, deep: 11 }
const FOOT = { y: 114, across: 44, deep: 7 }
const WIRES_PER_SIDE = 13

const RINGS = [0.22, 0.42, 0.62, 0.82].map(function placeRing(share) {
  return {
    y: RIM.y + (FOOT.y - RIM.y) * share,
    across: RIM.across + (FOOT.across - RIM.across) * share,
    deep: RIM.deep + (FOOT.deep - RIM.deep) * share,
  }
})

const FRONT_WIRES = listWires(1)
const BACK_WIRES = listWires(-1)

// 1 is the side that bulges towards the reader, -1 the side behind it.
function listWires(side: 1 | -1): string[] {
  return Array.from({ length: WIRES_PER_SIDE }, function writeWire(_, wire) {
    const angle = (wire / (WIRES_PER_SIDE - 1)) * Math.PI
    const top = placeOnRing(RIM, angle, side)
    const bottom = placeOnRing(FOOT, angle, side)

    return `M${top.x} ${top.y}L${bottom.x} ${bottom.y}`
  })
}

function placeOnRing(ring: typeof RIM, angle: number, side: 1 | -1): Place {
  return {
    x: roundForPath(MIDDLE - Math.cos(angle) * ring.across),
    y: roundForPath(ring.y + Math.sin(angle) * ring.deep * side),
  }
}

// The server and the browser differ in the last decimals, and pages must match.
function roundForPath(amount: number): number {
  return Math.round(amount * 100) / 100
}

const BALL_EDGE =
  'M14 3.500L21 2.500L28.500 4L33 9L37.500 14.500L36.500 21.500L38 27L32.500 33L26 37.500L19.500 36.500L12.500 37L6.500 31.500L2.500 25.500L4 18.500L3 12.500L8.500 7z'

const BALL_BRIGHT_SIDES =
  'M14 3.500L21 2.500L18 11L8.500 7zM18 11L28 13L23 21L13 19zM3 12.500L8.500 7L18 11L13 19zM28 13L37.500 14.500L36.500 21.500z'

const BALL_DARK_SIDES =
  'M23 21L36.500 21.500L38 27L32.500 33zM13 19L23 21L16 29zM16 29L26 37.500L19.500 36.500L12.500 37zM4 18.500L13 19L2.500 25.500z'

const BALL_FOLDS =
  'M14 3.500L18 11L8.500 7M18 11L28 13L28.500 4M28 13L33 9M28 13L37.500 14.500M28 13L23 21L13 19L18 11M13 19L3 12.500M13 19L2.500 25.500M13 19L16 29L23 21L36.500 21.500M23 21L32.500 33M16 29L6.500 31.500M16 29L12.500 37M16 29L26 37.500L23 21'
