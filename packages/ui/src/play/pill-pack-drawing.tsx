import { useId } from 'react'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Pattern,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { type DoseLook, type PillShape, pickTear } from './pill-pack-rules'

// Light and shade on foil and plastic are white and black in every design.
const LIGHT = '#ffffff'
const SHADE = '#000000'
const TABLET_WHITE = '#fdfcf8'

export const BLISTER_WIDTH = 48
const ROUND_HEIGHT = 48
const TALL_HEIGHT = 66
const MIDDLE = 24

// The place of the pill, with one tear across it. The foil on both sides of the
// tear is bent: one side catches the light, the other lies in the shade.
const TEAR =
  'M15 21 L19.500 13.500 L22.500 20 L25.500 23.500 L27 30 L30.500 34.500 ' +
  'L34.500 45 L30 52 L26 46.500 L22.500 43.500 L20 36 L16.500 31 Z'
const LIT_SIDE =
  'M19.500 13.500 Q34.500 9 35 26 L34.500 45 L30.500 34.500 L27 30 ' +
  'L25.500 23.500 L22.500 20 Z'
const SHADED_SIDE =
  'M15 21 L16.500 31 L20 36 L22.500 43.500 L26 46.500 L30 52 ' +
  'Q13.500 58.500 13 40 Z'

// The plastic keeps the bend the finger gave it.
const LIT_BEND = 'M39.500 36 Q39.500 53 28 57.500'
const SHADED_BEND = 'M8.500 34 Q7.500 15 19.500 9'

// The same tear turned four ways, so a used pack never looks stamped.
const TEAR_TURNS = [
  { across: 1, down: 1 },
  { across: -1, down: 1 },
  { across: 1, down: -1 },
  { across: -1, down: -1 },
]

interface BlisterPartProps {
  shape: PillShape
}

interface SocketProps extends BlisterPartProps {
  look: DoseLook
}

interface TornFoilProps extends BlisterPartProps {
  id: string
}

interface PillProps extends BlisterPartProps {
  color: string | undefined
}

interface PillBodyProps {
  color: string
  paintId: string
}

interface TabletProps extends PillBodyProps {
  centerY: number
  radius: number
}

export function readBlisterHeight(shape: PillShape): number {
  if (shape == 'round') {
    return ROUND_HEIGHT
  }

  return TALL_HEIGHT
}

function writeViewBox(shape: PillShape): string {
  return `0 0 ${BLISTER_WIDTH} ${readBlisterHeight(shape)}`
}

// The pressed grain of the foil and the light that runs over it.
export function FoilSurface() {
  const paintId = useId()
  const grainId = `${paintId}-grain`
  const sheenId = `${paintId}-sheen`

  return (
    <Svg height="100%" width="100%">
      <Defs>
        <Pattern
          height={4}
          id={grainId}
          patternUnits="userSpaceOnUse"
          width={4}
        >
          <Path
            d="M0 4L4 0"
            stroke={SHADE}
            strokeOpacity={0.05}
            strokeWidth={0.6}
          />
          <Path
            d="M0 0L4 4"
            stroke={LIGHT}
            strokeOpacity={0.07}
            strokeWidth={0.6}
          />
        </Pattern>
        <LinearGradient id={sheenId} x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor={LIGHT} stopOpacity={0.22} />
          <Stop offset="0.3" stopColor={LIGHT} stopOpacity={0} />
          <Stop offset="0.46" stopColor={LIGHT} stopOpacity={0.16} />
          <Stop offset="0.6" stopColor={SHADE} stopOpacity={0.02} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.09} />
        </LinearGradient>
      </Defs>

      <Rect fill={`url(#${sheenId})`} height="100%" width="100%" />
      <Rect fill={`url(#${grainId})`} height="100%" width="100%" />
    </Svg>
  )
}

// The place pressed into the foil. It stays when the pill is gone.
export function Socket({ shape, look }: SocketProps) {
  const design = useDesign()
  const paintId = useId()
  const floorId = `${paintId}-floor`
  const height = readBlisterHeight(shape)

  return (
    <Svg height="100%" viewBox={writeViewBox(shape)} width="100%">
      <Defs>
        <LinearGradient id={floorId} x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.2} />
          <Stop offset="0.45" stopColor={SHADE} stopOpacity={0.07} />
          <Stop offset="1" stopColor={LIGHT} stopOpacity={0.4} />
        </LinearGradient>
      </Defs>

      <Rect
        fill={`url(#${floorId})`}
        height={height - 8}
        rx={20}
        width={40}
        x={4}
        y={4}
      />
      <Rect
        fill="none"
        height={height - 7}
        rx={20.5}
        stroke={LIGHT}
        strokeOpacity={0.45}
        width={41}
        x={3.5}
        y={3.5}
      />

      {look == 'due' && (
        <Rect
          fill="none"
          height={height - 2}
          rx={23}
          stroke={design.primaryInk}
          strokeWidth={1.75}
          width={46}
          x={1}
          y={1}
        />
      )}

      {look == 'missed' && (
        <Rect
          fill="none"
          height={height - 2}
          rx={23}
          stroke={design.mutedForeground}
          strokeDasharray="2.5 3.500"
          strokeLinecap="round"
          strokeWidth={1.25}
          width={46}
          x={1}
          y={1}
        />
      )}
    </Svg>
  )
}

export function Pill({ shape, color }: PillProps) {
  const design = useDesign()
  const paintId = useId()

  return (
    <Svg height="100%" viewBox={writeViewBox(shape)} width="100%">
      <Defs>
        <LinearGradient id={`${paintId}-side`} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.16} />
          <Stop offset="0.28" stopColor={LIGHT} stopOpacity={0.5} />
          <Stop offset="0.5" stopColor={LIGHT} stopOpacity={0} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.38} />
        </LinearGradient>
        <RadialGradient cx="0.36" cy="0.3" id={`${paintId}-round`} r="0.75">
          <Stop offset="0" stopColor={LIGHT} stopOpacity={0.5} />
          <Stop offset="0.5" stopColor={LIGHT} stopOpacity={0} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.24} />
        </RadialGradient>
        <RadialGradient cx="0.62" cy="0.74" id={`${paintId}-glow`} r="0.6">
          <Stop offset="0" stopColor={LIGHT} stopOpacity={0.62} />
          <Stop offset="0.45" stopColor={LIGHT} stopOpacity={0.18} />
          <Stop offset="1" stopColor={LIGHT} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={`${paintId}-depth`} x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.34} />
          <Stop offset="0.5" stopColor={SHADE} stopOpacity={0.08} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.12} />
        </LinearGradient>
      </Defs>

      {shape == 'round' && (
        <Tablet
          centerY={MIDDLE}
          color={color ?? TABLET_WHITE}
          paintId={paintId}
          radius={13.5}
        />
      )}

      {shape == 'pair' && (
        <G>
          <Tablet
            centerY={21}
            color={color ?? TABLET_WHITE}
            paintId={paintId}
            radius={10.5}
          />
          <Tablet
            centerY={45}
            color={color ?? TABLET_WHITE}
            paintId={paintId}
            radius={10.5}
          />
        </G>
      )}

      {shape == 'capsule' && (
        <Capsule color={color ?? design.primary} paintId={paintId} />
      )}

      {shape == 'softgel' && (
        <Softgel color={color ?? design.primary} paintId={paintId} />
      )}
    </Svg>
  )
}

function Tablet({ centerY, radius, color, paintId }: TabletProps) {
  const grooveReach = radius * 0.62

  return (
    <G>
      <Ellipse
        cx={MIDDLE + 2}
        cy={centerY + 3}
        fill={SHADE}
        fillOpacity={0.16}
        rx={radius}
        ry={radius}
      />
      <Circle cx={MIDDLE} cy={centerY} fill={color} r={radius} />
      <Circle
        cx={MIDDLE}
        cy={centerY}
        fill={`url(#${paintId}-round)`}
        r={radius}
      />
      <Circle
        cx={MIDDLE}
        cy={centerY}
        fill="none"
        r={radius - 2.4}
        stroke={SHADE}
        strokeOpacity={0.09}
        strokeWidth={0.8}
      />
      <Line
        stroke={SHADE}
        strokeLinecap="round"
        strokeOpacity={0.24}
        strokeWidth={1.2}
        x1={MIDDLE - grooveReach}
        x2={MIDDLE + grooveReach}
        y1={centerY}
        y2={centerY}
      />
      <Line
        stroke={LIGHT}
        strokeLinecap="round"
        strokeOpacity={0.8}
        strokeWidth={0.8}
        x1={MIDDLE - grooveReach}
        x2={MIDDLE + grooveReach}
        y1={centerY + 1.1}
        y2={centerY + 1.1}
      />
    </G>
  )
}

function Capsule({ color, paintId }: PillBodyProps) {
  return (
    <G>
      <Rect
        fill={SHADE}
        fillOpacity={0.18}
        height={45}
        rx={10}
        width={20}
        x={16.5}
        y={14}
      />
      <Rect
        fill={TABLET_WHITE}
        height={44}
        rx={9.5}
        width={19}
        x={14.5}
        y={11}
      />
      <Path d="M14 34V21A10 10 0 0 1 34 21V34Q24 36.500 14 34Z" fill={color} />
      <Path
        d="M14 34Q24 36.500 34 34V35.500Q24 38 14 35.500Z"
        fill={SHADE}
        fillOpacity={0.16}
      />
      <Rect
        fill={`url(#${paintId}-side)`}
        height={44}
        rx={10}
        width={20}
        x={14}
        y={11}
      />
    </G>
  )
}

// Light goes through the oil, so it falls colored on the foil beside it.
function Softgel({ color, paintId }: PillBodyProps) {
  return (
    <G>
      <Rect
        fill={SHADE}
        fillOpacity={0.12}
        height={43}
        rx={11.5}
        width={23}
        x={14.5}
        y={14.5}
      />
      <Rect
        fill={color}
        fillOpacity={0.4}
        height={43}
        rx={12}
        width={24}
        x={15}
        y={15}
      />
      <Rect fill={color} height={42} rx={11.5} width={23} x={12.5} y={12} />
      <Rect
        fill={`url(#${paintId}-depth)`}
        height={42}
        rx={11.5}
        width={23}
        x={12.5}
        y={12}
      />
      <Rect
        fill={`url(#${paintId}-glow)`}
        height={42}
        rx={11.5}
        width={23}
        x={12.5}
        y={12}
      />
      <Path
        d="M16.500 30V23.500Q16.500 17 21 15.800"
        fill="none"
        stroke={LIGHT}
        strokeLinecap="round"
        strokeOpacity={0.85}
        strokeWidth={2}
      />
    </G>
  )
}

// The clear dome over the pill, with a window of light on its shoulder.
export function DomeLight({ shape }: BlisterPartProps) {
  const paintId = useId()
  const domeId = `${paintId}-dome`
  const height = readBlisterHeight(shape)
  const lowerEdge = height - 24

  return (
    <Svg height="100%" viewBox={writeViewBox(shape)} width="100%">
      <Defs>
        <LinearGradient id={domeId} x1="0.1" x2="0.9" y1="0" y2="1">
          <Stop offset="0" stopColor={LIGHT} stopOpacity={0.42} />
          <Stop offset="0.34" stopColor={LIGHT} stopOpacity={0.08} />
          <Stop offset="0.7" stopColor={LIGHT} stopOpacity={0} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.12} />
        </LinearGradient>
      </Defs>

      <Rect
        fill={`url(#${domeId})`}
        height={height - 11}
        rx={18.5}
        stroke={SHADE}
        strokeOpacity={0.14}
        strokeWidth={0.7}
        width={37}
        x={5.5}
        y={5.5}
      />
      <Path
        d="M8.300 25.500V24A15.700 15.700 0 0 1 20.500 8.700"
        fill="none"
        stroke={LIGHT}
        strokeLinecap="round"
        strokeOpacity={0.95}
        strokeWidth={2.2}
      />
      <Path
        d={`M40 ${lowerEdge}A16 16 0 0 1 28 ${height - 8.3}`}
        fill="none"
        stroke={LIGHT}
        strokeLinecap="round"
        strokeOpacity={0.6}
        strokeWidth={1.3}
      />
    </Svg>
  )
}

// The hollow a finger presses into the dome.
export function DomeDent({ shape }: BlisterPartProps) {
  const paintId = useId()
  const dentId = `${paintId}-dent`
  const height = readBlisterHeight(shape)

  return (
    <Svg height="100%" viewBox={writeViewBox(shape)} width="100%">
      <Defs>
        <RadialGradient cx="0.42" cy="0.4" id={dentId} r="0.6">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.34} />
          <Stop offset="0.6" stopColor={SHADE} stopOpacity={0.14} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Rect
        fill={`url(#${dentId})`}
        height={height - 11}
        rx={18.5}
        width={37}
        x={5.5}
        y={5.5}
      />
    </Svg>
  )
}

export function TornFoil({ shape, id }: TornFoilProps) {
  const design = useDesign()
  const paintId = useId()
  const holeId = `${paintId}-hole`
  const height = readBlisterHeight(shape)
  const squeeze = (height - 8) / (TALL_HEIGHT - 8)
  const turn = TEAR_TURNS[pickTear(id, TEAR_TURNS.length)]
  const scale = `${turn?.across} ${squeeze * (turn?.down ?? 1)}`
  const center = `translate(${MIDDLE} ${height / 2})`
  const holePlace = `${center} scale(${scale}) translate(-24 -33)`
  const bendPlace = `${center} scale(1 ${squeeze}) translate(-24 -33)`

  return (
    <Svg height="100%" viewBox={writeViewBox(shape)} width="100%">
      <Defs>
        <LinearGradient id={holeId} x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.62} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.36} />
        </LinearGradient>
      </Defs>

      <G transform={holePlace}>
        <Path d={SHADED_SIDE} fill={SHADE} fillOpacity={0.13} />
        <Path d={LIT_SIDE} fill={design.secondary} />
        <Path d={LIT_SIDE} fill={LIGHT} fillOpacity={0.24} />
        <Path
          d={TEAR}
          fill={`url(#${holeId})`}
          stroke={LIGHT}
          strokeLinejoin="round"
          strokeOpacity={0.55}
          strokeWidth={0.9}
        />
      </G>

      <G transform={bendPlace}>
        <Path
          d={SHADED_BEND}
          fill="none"
          stroke={SHADE}
          strokeLinecap="round"
          strokeOpacity={0.2}
          strokeWidth={1.6}
        />
        <Path
          d={LIT_BEND}
          fill="none"
          stroke={LIGHT}
          strokeLinecap="round"
          strokeOpacity={0.7}
          strokeWidth={1.3}
        />
      </G>
    </Svg>
  )
}
