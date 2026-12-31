import { type ReactNode, useId } from 'react'
import Svg, {
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg'

import { useDesign } from '../../design/design-provider'
import { LIGHT, SHADE } from '../../design/light-and-shade'

export type CandleVariant = 'ivory' | 'brand'

// The drawing is made in these units and scaled as a whole.
export const STAGE_WIDTH = 152
export const STAGE_HEIGHT = 312
export const CENTER_X = STAGE_WIDTH / 2
export const WAX_RADIUS = 37
export const WICK_HEIGHT = 13
export const FLAME_WIDTH = 60
export const FLAME_HEIGHT = 92
export const HALO_SIZE = 300
export const SMOKE_HEIGHT = 130
export const GROUND_WIDTH = 250
export const GROUND_HEIGHT = 56

export const BASE_Y = 282
const FULL_WAX_HEIGHT = 186
const RIM = 7.5

// Wax, fire and light look the same in every design.
const IVORY = '#f4e9d8'
const WICK = '#2b2320'
const EMBER = '#ff7a2e'
const GLOW = '#ff9d3c'
const HALO = '#ffb765'
const FLAME_EDGE = '#ff8a1e'
const FLAME_BODY = '#ffc04a'
const FLAME_HEART = '#fff3cf'
const FLAME_FOOT = '#5b7fe0'

interface WaxProps {
  shareLeft: number
  markShares: readonly number[]
  variant: CandleVariant
}

interface WaxGlowProps {
  shareLeft: number
}

interface FlameProps {
  part: 'body' | 'heart'
}

export function findWaxTop(shareLeft: number): number {
  return BASE_Y - shareLeft * FULL_WAX_HEIGHT
}

export function CandleHalo() {
  const haloId = usePaintId('halo')

  return (
    <Svg height="100%" viewBox="0 0 100 100" width="100%">
      <Defs>
        <RadialGradient cx="0.5" cy="0.5" id={haloId} r="0.5">
          <Stop offset="0" stopColor={HALO} stopOpacity={0.5} />
          <Stop offset="0.18" stopColor={HALO} stopOpacity={0.27} />
          <Stop offset="0.45" stopColor={HALO} stopOpacity={0.09} />
          <Stop offset="0.75" stopColor={HALO} stopOpacity={0.02} />
          <Stop offset="1" stopColor={HALO} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={50} cy={50} fill={`url(#${haloId})`} rx={50} ry={50} />
    </Svg>
  )
}

export function GroundLight() {
  const lightId = usePaintId('ground')

  return (
    <Svg
      height="100%"
      viewBox={`0 0 ${GROUND_WIDTH} ${GROUND_HEIGHT}`}
      width="100%"
    >
      <Defs>
        <RadialGradient cx="0.5" cy="0.5" id={lightId} r="0.5">
          <Stop offset="0" stopColor={GLOW} stopOpacity={0.6} />
          <Stop offset="0.5" stopColor={GLOW} stopOpacity={0.3} />
          <Stop offset="0.8" stopColor={GLOW} stopOpacity={0.07} />
          <Stop offset="1" stopColor={GLOW} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse
        cx={GROUND_WIDTH / 2}
        cy={GROUND_HEIGHT / 2}
        fill={`url(#${lightId})`}
        rx={GROUND_WIDTH / 2}
        ry={GROUND_HEIGHT / 2}
      />
    </Svg>
  )
}

export function CandleBody({ shareLeft, markShares, variant }: WaxProps) {
  const design = useDesign()
  const paintId = usePaintId('wax')
  const roundId = `${paintId}-round`
  const dimId = `${paintId}-dim`
  const top = findWaxTop(shareLeft)
  const poolRadius = findPoolRadius(shareLeft)
  // The rim melts into the pool in the last moments.
  const rimStrength = Math.min(1, shareLeft / 0.04)

  function pickWaxColor() {
    switch (variant) {
      case 'ivory':
        return IVORY

      case 'brand':
        return design.primary
    }
  }

  const waxColor = pickWaxColor()
  const wall = writeWall(top)

  const sharesInWax = markShares.filter(function isInWax(markShare) {
    return markShare < shareLeft && markShare > 0
  })

  return (
    <StageDrawing>
      <Defs>
        <LinearGradient id={roundId} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.24} />
          <Stop offset="0.16" stopColor={SHADE} stopOpacity={0.07} />
          <Stop offset="0.32" stopColor={LIGHT} stopOpacity={0.3} />
          <Stop offset="0.52" stopColor={LIGHT} stopOpacity={0} />
          <Stop offset="0.8" stopColor={SHADE} stopOpacity={0.12} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.32} />
        </LinearGradient>
        <LinearGradient id={dimId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={design.secondary} stopOpacity={0.12} />
          <Stop offset="1" stopColor={design.secondary} stopOpacity={0.48} />
        </LinearGradient>
      </Defs>

      <Dish />
      <Ellipse
        cx={CENTER_X}
        cy={BASE_Y + 1.5}
        fill={SHADE}
        fillOpacity={0.1}
        rx={poolRadius + 7}
        ry={(poolRadius + 7) * 0.2}
      />

      <Ellipse
        cx={CENTER_X}
        cy={BASE_Y + 0.5}
        fill={waxColor}
        rx={poolRadius}
        ry={poolRadius * 0.2}
      />
      <Ellipse
        cx={CENTER_X}
        cy={BASE_Y + 0.5}
        fill={`url(#${roundId})`}
        rx={poolRadius}
        ry={poolRadius * 0.2}
      />
      <Ellipse
        cx={CENTER_X}
        cy={BASE_Y + 0.5}
        fill={design.secondary}
        fillOpacity={0.34}
        rx={poolRadius}
        ry={poolRadius * 0.2}
      />

      <Path d={wall} fill={waxColor} />
      <Path d={wall} fill={`url(#${dimId})`} />
      <Path d={wall} fill={`url(#${roundId})`} />

      {sharesInWax.map(function drawMark(markShare, index) {
        const markKey = `${index}-${markShare}`

        return <WaxMark height={findWaxTop(markShare)} key={markKey} />
      })}

      <G opacity={rimStrength}>
        <Ellipse
          cx={CENTER_X}
          cy={top}
          fill={waxColor}
          rx={WAX_RADIUS}
          ry={RIM}
        />
        <Ellipse
          cx={CENTER_X}
          cy={top}
          fill={LIGHT}
          fillOpacity={0.28}
          rx={WAX_RADIUS}
          ry={RIM}
        />
        <Ellipse
          cx={CENTER_X}
          cy={top + 0.8}
          fill={SHADE}
          fillOpacity={0.1}
          rx={WAX_RADIUS - 6}
          ry={RIM - 1.9}
        />
      </G>
      <Path
        d={writeWick(top)}
        fill="none"
        stroke={WICK}
        strokeLinecap="round"
        strokeWidth={2.2}
      />
    </StageDrawing>
  )
}

function Dish() {
  const design = useDesign()
  const dishId = usePaintId('dish')

  return (
    <G>
      <Defs>
        <LinearGradient id={dishId} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.16} />
          <Stop offset="0.35" stopColor={LIGHT} stopOpacity={0.22} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.2} />
        </LinearGradient>
      </Defs>
      <Ellipse
        cx={CENTER_X}
        cy={BASE_Y + 17}
        fill={SHADE}
        fillOpacity={0.1}
        rx={58}
        ry={7}
      />
      <Path d={DISH_SIDE} fill={design.switchTrack} />
      <Path d={DISH_SIDE} fill={`url(#${dishId})`} />
      <Ellipse
        cx={CENTER_X}
        cy={BASE_Y}
        fill={design.secondary}
        rx={DISH_RADIUS}
        ry={DISH_DEPTH}
      />
      <Ellipse
        cx={CENTER_X}
        cy={BASE_Y}
        fill="none"
        rx={DISH_RADIUS - 0.5}
        ry={DISH_DEPTH - 0.5}
        stroke={LIGHT}
        strokeOpacity={0.35}
      />
    </G>
  )
}

interface WaxMarkProps {
  height: number
}

function WaxMark({ height }: WaxMarkProps) {
  return (
    <G fill="none">
      <Path d={writeRing(height)} stroke={SHADE} strokeOpacity={0.26} />
      <Path d={writeRing(height + 1)} stroke={LIGHT} strokeOpacity={0.4} />
    </G>
  )
}

// Light that shines through the upper wax and lies in the melted pool.
export function WaxGlow({ shareLeft }: WaxGlowProps) {
  const paintId = usePaintId('glow')
  const depthId = `${paintId}-depth`
  const poolId = `${paintId}-pool`
  const top = findWaxTop(shareLeft)
  const glowDepth = Math.min(86, BASE_Y - top)

  return (
    <StageDrawing>
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={depthId}
          x1={0}
          x2={0}
          y1={top}
          y2={top + glowDepth + 1}
        >
          <Stop offset="0" stopColor={GLOW} stopOpacity={0.78} />
          <Stop offset="0.3" stopColor={GLOW} stopOpacity={0.42} />
          <Stop offset="0.65" stopColor={GLOW} stopOpacity={0.12} />
          <Stop offset="1" stopColor={GLOW} stopOpacity={0} />
        </LinearGradient>
        <RadialGradient cx="0.5" cy="0.5" id={poolId} r="0.5">
          <Stop offset="0" stopColor={FLAME_HEART} stopOpacity={1} />
          <Stop offset="0.55" stopColor={FLAME_BODY} stopOpacity={0.8} />
          <Stop offset="1" stopColor={GLOW} stopOpacity={0.35} />
        </RadialGradient>
      </Defs>
      <Path d={writeWall(top)} fill={`url(#${depthId})`} />
      <Ellipse
        cx={CENTER_X}
        cy={top}
        fill={`url(#${poolId})`}
        rx={WAX_RADIUS}
        ry={RIM}
      />
      <Path
        d={writeWick(top)}
        fill="none"
        stroke={WICK}
        strokeLinecap="round"
        strokeWidth={2.2}
      />
      <Line
        stroke={EMBER}
        strokeLinecap="round"
        strokeWidth={2.4}
        x1={CENTER_X + 1.1}
        x2={CENTER_X + 1.5}
        y1={top - WICK_HEIGHT + 2.5}
        y2={top - WICK_HEIGHT}
      />
    </StageDrawing>
  )
}

export function CandleFlame({ part }: FlameProps) {
  switch (part) {
    case 'body':
      return <FlameBody />

    case 'heart':
      return <FlameHeart />
  }
}

function FlameBody() {
  const paintId = usePaintId('flame')

  return (
    <Svg
      height="100%"
      viewBox={`0 0 ${FLAME_WIDTH} ${FLAME_HEIGHT}`}
      width="100%"
    >
      <Defs>
        <LinearGradient id={paintId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={FLAME_EDGE} stopOpacity={0.55} />
          <Stop offset="0.3" stopColor={FLAME_EDGE} stopOpacity={0.95} />
          <Stop offset="0.62" stopColor={FLAME_BODY} stopOpacity={1} />
          <Stop offset="0.84" stopColor={FLAME_EDGE} stopOpacity={0.75} />
          <Stop offset="1" stopColor={FLAME_FOOT} stopOpacity={0.3} />
        </LinearGradient>
      </Defs>
      <Path d={FLAME_BODY_SHAPE} fill={`url(#${paintId})`} />
    </Svg>
  )
}

function FlameHeart() {
  const paintId = usePaintId('heart')

  return (
    <Svg
      height="100%"
      viewBox={`0 0 ${FLAME_WIDTH} ${FLAME_HEIGHT}`}
      width="100%"
    >
      <Defs>
        <LinearGradient id={paintId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={FLAME_BODY} stopOpacity={0.2} />
          <Stop offset="0.35" stopColor={FLAME_HEART} stopOpacity={0.95} />
          <Stop offset="0.75" stopColor={FLAME_HEART} stopOpacity={1} />
          <Stop offset="1" stopColor={FLAME_BODY} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        d={FLAME_MIDDLE_SHAPE}
        fill={`url(#${paintId})`}
        fillOpacity={0.4}
      />
      <Path d={FLAME_HEART_SHAPE} fill={`url(#${paintId})`} />
    </Svg>
  )
}

export function CandleSmoke() {
  const design = useDesign()
  const paintId = usePaintId('smoke')
  const paint = `url(#${paintId})`

  return (
    <Svg
      height="100%"
      viewBox={`0 0 ${FLAME_WIDTH} ${SMOKE_HEIGHT}`}
      width="100%"
    >
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paintId}
          x1={0}
          x2={0}
          y1={0}
          y2={SMOKE_HEIGHT}
        >
          <Stop offset="0" stopColor={design.mutedForeground} stopOpacity={0} />
          <Stop
            offset="0.5"
            stopColor={design.mutedForeground}
            stopOpacity={0.5}
          />
          <Stop
            offset="1"
            stopColor={design.mutedForeground}
            stopOpacity={0.9}
          />
        </LinearGradient>
      </Defs>
      <G fill="none" stroke={paint} strokeLinecap="round">
        <Path d={SMOKE_THREAD} strokeOpacity={0.25} strokeWidth={5} />
        <Path d={SMOKE_THREAD} strokeWidth={1.6} />
        <Path d={SMOKE_SECOND_THREAD} strokeOpacity={0.6} />
      </G>
    </Svg>
  )
}

interface StageDrawingProps {
  children: ReactNode
}

function StageDrawing({ children }: StageDrawingProps) {
  return (
    <Svg
      height="100%"
      viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
      width="100%"
    >
      {children}
    </Svg>
  )
}

const DISH_RADIUS = 70
const DISH_DEPTH = 14
const DISH_SIDE =
  `M${CENTER_X - DISH_RADIUS} ${BASE_Y} ` +
  `C${CENTER_X - DISH_RADIUS + 3} ${BASE_Y + 13} ` +
  `${CENTER_X - 48} ${BASE_Y + 20} ${CENTER_X} ${BASE_Y + 20} ` +
  `C${CENTER_X + 48} ${BASE_Y + 20} ` +
  `${CENTER_X + DISH_RADIUS - 3} ${BASE_Y + 13} ` +
  `${CENTER_X + DISH_RADIUS} ${BASE_Y} Z`

const FLAME_BODY_SHAPE =
  'M30 90 C20 90 14 81 15 69 C16 54 28 42 31 6 ' +
  'C34 40 45 54 45 69 C45 81 40 90 30 90 Z'
const FLAME_MIDDLE_SHAPE =
  'M30 88 C22 88 17 80 18 69 C19 57 28 47 31 22 ' +
  'C33.5 46 42 57 42 69 C42 80 38 88 30 88 Z'
const FLAME_HEART_SHAPE =
  'M30 86 C24 86 20 79 21 70 C22 60 29 51 31 32 ' +
  'C33 51 39 60 39 70 C39 79 36 86 30 86 Z'

const SMOKE_THREAD =
  'M31 128 C31 112 23 102 27 86 C31 70 39 62 34 44 C30 30 24 22 30 4'
const SMOKE_SECOND_THREAD =
  'M31 128 C32 110 37 102 32 86 C27 70 25 60 31 46 C37 32 38 22 34 8'

// Only the last of the wax runs out into the dish.
function findPoolRadius(shareLeft: number): number {
  const moltenShare = Math.max(0, 1 - shareLeft / 0.3)

  return WAX_RADIUS + moltenShare * 13
}

function writeWall(top: number): string {
  const start = CENTER_X - WAX_RADIUS
  const end = CENTER_X + WAX_RADIUS

  return (
    `M${start} ${top} V${BASE_Y} ` +
    `A${WAX_RADIUS} ${RIM} 0 0 0 ${end} ${BASE_Y} V${top} ` +
    `A${WAX_RADIUS} ${RIM} 0 0 1 ${start} ${top} Z`
  )
}

function writeRing(height: number): string {
  const start = CENTER_X - WAX_RADIUS
  const end = CENTER_X + WAX_RADIUS

  return `M${start} ${height} A${WAX_RADIUS} ${RIM} 0 0 0 ${end} ${height}`
}

function writeWick(top: number): string {
  const tip = top - WICK_HEIGHT

  return `M${CENTER_X} ${top + 1} C${CENTER_X - 1.5} ${top - 5} ${CENTER_X} ${top - 9} ${CENTER_X + 1.5} ${tip}`
}

// A paint address breaks on the colons that useId puts in.
function usePaintId(name: string): string {
  const drawingId = useId().replaceAll(':', '')

  return `candle-${name}-${drawingId}`
}
