import { useId } from 'react'
import Svg, {
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import {
  findFilledShare,
  findSurfaceY,
  GOAL_Y,
  SHEET_HEIGHT,
  SHEET_WIDTH,
} from './savings-jar-level'

// Light and shade on glass are white and black in every design.
const LIGHT = '#ffffff'
const SHADE = '#000000'

const JAR_OUTLINE =
  'M66 34 V47 C66 62 28 64 28 96 V246 C28 263 37 271 54 272 ' +
  'Q120 278 186 272 C203 271 212 263 212 246 V96 ' +
  'C212 64 174 62 174 47 V34'
const INNER_WALL =
  'M71 37 V48 C71 66 34 68 34 99 V236 A24 24 0 0 0 58 260 H182 ' +
  'A24 24 0 0 0 206 236 V99C206 68 169 66 169 48 V37'
const THICK_BASE =
  'M28 196 V246 C28 263 37 271 54 272 Q120 278 186 272 ' +
  'C203 271 212 263 212 246 V196 H206 V236 A24 24 0 0 1 182 260 ' +
  'H58 A24 24 0 0 1 34 236 V196 Z'
const RIM_BAND = 'M62 22 V30 A58 7 0 0 0 178 30 V22 A58 7 0 0 1 62 22 Z'
const GOAL_LINE = `M34 ${GOAL_Y - 3} Q120 ${GOAL_Y + 4} 206 ${GOAL_Y - 3}`

const OUTLINE_STRENGTH = 0.34
const OUTLINE_WIDTH = 1.25

const LID_SIDE = 'M57 12 V34 A63 7.5 0 0 0 183 34 V12 A63 7.5 0 0 1 57 12 Z'
const LID_CENTER_X = 120
const LID_RADIUS = 63
const LID_GROOVE_ANGLES = [
  -75, -65, -55, -45, -35, -25, -15, -5, 5, 15, 25, 35, 45, 55, 65, 75,
]

interface JarFrontProps {
  value: number
  max: number
  markAmounts: readonly number[]
}

interface JarMarkProps {
  amount: number
  max: number
  isReached: boolean
}

export function JarBack() {
  const design = useDesign()
  const paintId = useId()
  const shadowId = `${paintId}-shadow`
  const openingId = `${paintId}-opening`

  return (
    <Svg height={SHEET_HEIGHT} width={SHEET_WIDTH}>
      <Defs>
        <LinearGradient id={openingId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.34} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.06} />
        </LinearGradient>
        <RadialGradient cx="0.5" cy="0.5" id={shadowId} r="0.5">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.34} />
          <Stop offset="0.7" stopColor={SHADE} stopOpacity={0.16} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Ellipse cx={126} cy={274} fill={`url(#${shadowId})`} rx={108} ry={12} />
      <Path d={JAR_OUTLINE} fill={LIGHT} fillOpacity={0.07} />

      <Ellipse
        cx={120}
        cy={22}
        fill={LIGHT}
        fillOpacity={0.12}
        rx={58}
        ry={7}
        stroke={design.foreground}
        strokeOpacity={OUTLINE_STRENGTH}
        strokeWidth={OUTLINE_WIDTH}
      />
      <Ellipse
        cx={120}
        cy={22.5}
        fill={`url(#${openingId})`}
        rx={51}
        ry={5}
        stroke={design.foreground}
        strokeOpacity={0.2}
      />
    </Svg>
  )
}

// Liquid lets its own color through to the thick base and the table.
export function JarGlow() {
  const design = useDesign()
  const paintId = useId()
  const glowId = `${paintId}-glow`
  const baseId = `${paintId}-base`

  return (
    <Svg height={SHEET_HEIGHT} width={SHEET_WIDTH}>
      <Defs>
        <RadialGradient cx="0.5" cy="0.5" id={glowId} r="0.5">
          <Stop offset="0" stopColor={design.primary} stopOpacity={0.4} />
          <Stop offset="1" stopColor={design.primary} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={baseId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={design.primary} stopOpacity={0} />
          <Stop offset="0.8" stopColor={design.primary} stopOpacity={0.34} />
          <Stop offset="1" stopColor={design.primary} stopOpacity={0.2} />
        </LinearGradient>
      </Defs>

      <Ellipse cx={138} cy={277} fill={`url(#${glowId})`} rx={100} ry={11} />
      <Path d={THICK_BASE} fill={`url(#${baseId})`} />
    </Svg>
  )
}

export function JarFront({ value, max, markAmounts }: JarFrontProps) {
  const design = useDesign()
  const paintId = useId()
  const roundingId = `${paintId}-rounding`
  const windowId = `${paintId}-window`

  return (
    <Svg height={SHEET_HEIGHT} width={SHEET_WIDTH}>
      <Defs>
        <LinearGradient id={roundingId} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.24} />
          <Stop offset="0.08" stopColor={SHADE} stopOpacity={0.09} />
          <Stop offset="0.2" stopColor={SHADE} stopOpacity={0.02} />
          <Stop offset="0.5" stopColor={SHADE} stopOpacity={0} />
          <Stop offset="0.7" stopColor={SHADE} stopOpacity={0.03} />
          <Stop offset="0.84" stopColor={SHADE} stopOpacity={0.08} />
          <Stop offset="0.94" stopColor={SHADE} stopOpacity={0.17} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.28} />
        </LinearGradient>
        <LinearGradient id={windowId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={LIGHT} stopOpacity={0.06} />
          <Stop offset="0.45" stopColor={LIGHT} stopOpacity={0.36} />
          <Stop offset="1" stopColor={LIGHT} stopOpacity={0.05} />
        </LinearGradient>
      </Defs>

      <Path d={JAR_OUTLINE} fill={`url(#${roundingId})`} />

      <Rect
        fill={`url(#${windowId})`}
        height={148}
        rx={7}
        width={15}
        x={45}
        y={96}
      />
      <Rect
        fill={`url(#${windowId})`}
        height={148}
        rx={1.5}
        width={3}
        x={65}
        y={96}
      />
      <Rect
        fill={LIGHT}
        fillOpacity={0.26}
        height={118}
        rx={1.5}
        width={3}
        x={199}
        y={126}
      />
      <Path
        d="M72 60 C62 66 48 70 43 86"
        fill="none"
        stroke={LIGHT}
        strokeLinecap="round"
        strokeOpacity={0.55}
        strokeWidth={3.5}
      />

      {markAmounts.map(function showMark(amount) {
        return (
          <JarMark
            amount={amount}
            isReached={value >= amount}
            key={amount}
            max={max}
          />
        )
      })}

      <Path
        d={GOAL_LINE}
        fill="none"
        stroke={design.foreground}
        strokeOpacity={0.5}
        strokeWidth={1.5}
      />
      <Path
        d={INNER_WALL}
        fill="none"
        stroke={design.foreground}
        strokeOpacity={0.14}
      />
      <Path
        d={JAR_OUTLINE}
        fill="none"
        stroke={design.foreground}
        strokeOpacity={OUTLINE_STRENGTH}
        strokeWidth={OUTLINE_WIDTH}
      />
      <Path
        d={RIM_BAND}
        fill={design.foreground}
        fillOpacity={0.07}
        stroke={design.foreground}
        strokeOpacity={OUTLINE_STRENGTH}
        strokeWidth={OUTLINE_WIDTH}
      />
      <Path
        d="M74 30.6 Q88 33.4 104 34"
        fill="none"
        stroke={LIGHT}
        strokeLinecap="round"
        strokeOpacity={0.6}
        strokeWidth={2.5}
      />
    </Svg>
  )
}

function JarMark({ amount, max, isReached }: JarMarkProps) {
  const design = useDesign()
  const filledShare = findFilledShare(amount, max)
  const markY = findSurfaceY(filledShare)

  return (
    <Line
      stroke={pickMarkColor(isReached, design)}
      strokeLinecap="round"
      strokeOpacity={0.6}
      strokeWidth={1.5}
      x1={174}
      x2={190}
      y1={markY + 1.5}
      y2={markY}
    />
  )
}

interface MarkColors {
  foreground: string
  primaryForeground: string
}

function pickMarkColor(isReached: boolean, colors: MarkColors): string {
  if (isReached) {
    return colors.primaryForeground
  }

  return colors.foreground
}

export function JarLid() {
  const design = useDesign()
  const paintId = useId()
  const metalId = `${paintId}-metal`

  return (
    <Svg height={SHEET_HEIGHT} width={SHEET_WIDTH}>
      <Defs>
        <LinearGradient id={metalId} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.4} />
          <Stop offset="0.14" stopColor={SHADE} stopOpacity={0.1} />
          <Stop offset="0.24" stopColor={LIGHT} stopOpacity={0.6} />
          <Stop offset="0.36" stopColor={SHADE} stopOpacity={0.04} />
          <Stop offset="0.7" stopColor={SHADE} stopOpacity={0.14} />
          <Stop offset="0.88" stopColor={LIGHT} stopOpacity={0.12} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.44} />
        </LinearGradient>
      </Defs>

      <Path d={LID_SIDE} fill={design.secondary} />
      <Path d={LID_SIDE} fill={`url(#${metalId})`} />

      <G stroke={design.foreground} strokeOpacity={0.18}>
        {LID_GROOVE_ANGLES.map(function showGroove(angle) {
          const groove = placeGroove(angle)

          return (
            <Line
              key={angle}
              x1={groove.x}
              x2={groove.x}
              y1={18 + groove.drop}
              y2={31 + groove.drop}
            />
          )
        })}
      </G>

      <Path
        d={LID_SIDE}
        fill="none"
        stroke={design.foreground}
        strokeOpacity={0.4}
      />
      <Ellipse
        cx={LID_CENTER_X}
        cy={12}
        fill={design.secondary}
        rx={LID_RADIUS}
        ry={7.5}
        stroke={design.foreground}
        strokeOpacity={0.4}
      />
      <Ellipse
        cx={LID_CENTER_X}
        cy={11.6}
        fill={LIGHT}
        fillOpacity={0.14}
        rx={55}
        ry={5.4}
      />
    </Svg>
  )
}

// Grooves stand evenly around the lid, so they look closer near its sides.
function placeGroove(angle: number) {
  const turn = (angle * Math.PI) / 180

  return {
    x: LID_CENTER_X + LID_RADIUS * Math.sin(turn),
    drop: 7.5 * Math.cos(turn),
  }
}
