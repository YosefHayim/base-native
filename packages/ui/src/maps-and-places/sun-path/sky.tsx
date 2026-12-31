import { useId } from 'react'
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import { MINUTES_IN_DAY } from '../dates-and-times/time-units'
import {
  measureMoonOpacity,
  measureSpotOpacity,
  measureSunHeight,
  placeAcross,
  placeDown,
  placeHorizon,
  type SkyPlan,
  type SunPathMark,
} from './sun-path-day'
import {
  DUSK_GLOW,
  MOON_LIGHT,
  NIGHT_INK,
  pickSkyLight,
  SKY_WHITE,
  type SkyLight,
} from './sun-path-light'

interface SunPathSkyProps {
  plan: SkyPlan
  minute: number
  marks: readonly SunPathMark[]
  sunRadius: number
}

interface SkyPartProps {
  plan: SkyPlan
  light: SkyLight
}

interface SkyPaintsProps extends SkyPartProps {
  skyId: string
}

interface CurveProps extends SkyPartProps {
  skyId: string
  minute: number
}

interface MarkSpotsProps extends SkyPartProps {
  minute: number
  marks: readonly SunPathMark[]
  sunRadius: number
}

interface MoonProps {
  light: SkyLight
  skyId: string
  radius: number
}

interface CurveStretch {
  from: number
  to: number
}

export function SunPathSky({
  plan,
  minute,
  marks,
  sunRadius,
}: SunPathSkyProps) {
  // Two skies on one page must not share the names of their paints, and a paint
  // address breaks on the colons that useId puts in.
  const skyId = useId().replaceAll(':', '')
  const light = pickSkyLight(measureSunHeight(minute, plan))
  const { width, height } = plan

  const horizon = placeHorizon(plan)
  const sunAcross = placeAcross(minute, width)
  const sunDown = placeDown(minute, plan)
  const moonOpacity = measureMoonOpacity({ minute, plan, sunRadius })

  return (
    <Svg height={height} viewBox={`0 0 ${width} ${height}`} width={width}>
      <SkyPaints light={light} plan={plan} skyId={skyId} />

      <Rect fill={`url(#sky-${skyId})`} height={horizon} width={width} />

      <G clipPath={`url(#above-${skyId})`}>
        <Stars light={light} plan={plan} />
        <Ellipse
          cx={sunAcross}
          cy={horizon}
          fill={`url(#dusk-${skyId})`}
          opacity={light.duskOpacity}
          rx={width * 0.55}
          ry={horizon * 0.7}
        />
        <Circle
          cx={sunAcross}
          cy={sunDown}
          fill={`url(#glow-${skyId})`}
          opacity={light.glowOpacity}
          r={sunRadius * GLOW_SPREAD}
        />
      </G>

      <Rect
        fill={`url(#sea-${skyId})`}
        height={height - horizon}
        width={width}
        y={horizon}
      />
      <Rect
        fill={NIGHT_INK}
        height={height - horizon}
        opacity={light.seaShade}
        width={width}
        y={horizon}
      />

      <Curve light={light} minute={minute} plan={plan} skyId={skyId} />
      <MarkSpots
        light={light}
        marks={marks}
        minute={minute}
        plan={plan}
        sunRadius={sunRadius}
      />

      <G clipPath={`url(#above-${skyId})`}>
        <Circle
          cx={sunAcross}
          cy={sunDown}
          fill={`url(#sun-${skyId})`}
          r={sunRadius}
        />
      </G>

      <G clipPath={`url(#below-${skyId})`}>
        <G opacity={moonOpacity} x={sunAcross} y={sunDown}>
          <Moon light={light} radius={sunRadius} skyId={skyId} />
        </G>
      </G>
    </Svg>
  )
}

function SkyPaints({ plan, light, skyId }: SkyPaintsProps) {
  const { width, height } = plan
  const horizon = placeHorizon(plan)

  return (
    <Defs>
      <LinearGradient id={`sky-${skyId}`} x1="0" x2="0" y1="0" y2="1">
        <Stop offset="0" stopColor={light.top} />
        <Stop offset="1" stopColor={light.low} />
      </LinearGradient>

      <LinearGradient id={`sea-${skyId}`} x1="0" x2="0" y1="0" y2="1">
        <Stop offset="0" stopColor={light.low} />
        <Stop offset="1" stopColor={light.top} />
      </LinearGradient>

      <RadialGradient id={`dusk-${skyId}`}>
        <Stop offset="0" stopColor={DUSK_GLOW} stopOpacity={0.85} />
        <Stop offset="0.5" stopColor={DUSK_GLOW} stopOpacity={0.3} />
        <Stop offset="1" stopColor={DUSK_GLOW} stopOpacity={0} />
      </RadialGradient>

      <RadialGradient id={`glow-${skyId}`}>
        <Stop offset="0" stopColor={light.glow} stopOpacity={0.95} />
        <Stop offset="0.25" stopColor={light.glow} stopOpacity={0.6} />
        <Stop offset="0.55" stopColor={light.glow} stopOpacity={0.18} />
        <Stop offset="1" stopColor={light.glow} stopOpacity={0} />
      </RadialGradient>

      <RadialGradient id={`sun-${skyId}`}>
        <Stop offset="0.1" stopColor={light.glow} />
        <Stop offset="1" stopColor={light.sun} />
      </RadialGradient>

      <RadialGradient id={`moon-${skyId}`}>
        <Stop offset="0" stopColor={MOON_LIGHT} stopOpacity={0.2} />
        <Stop offset="1" stopColor={MOON_LIGHT} stopOpacity={0} />
      </RadialGradient>

      <ClipPath id={`above-${skyId}`}>
        <Rect height={horizon} width={width} />
      </ClipPath>

      <ClipPath id={`below-${skyId}`}>
        <Rect height={height - horizon} width={width} y={horizon} />
      </ClipPath>
    </Defs>
  )
}

function Stars({ plan, light }: SkyPartProps) {
  if (light.starOpacity == 0) {
    return null
  }

  return STARS.map(function showStar(star) {
    return (
      <Circle
        cx={star.across * plan.width}
        cy={star.down * plan.height}
        fill={SKY_WHITE}
        key={star.across}
        opacity={light.starOpacity * star.brightness}
        r={star.radius}
      />
    )
  })
}

function Curve({ plan, light, minute, skyId }: CurveProps) {
  const horizon = placeHorizon(plan)
  const wholeCurve = drawCurve(plan, { from: CURVE_START, to: CURVE_END })
  const passedCurve = drawCurve(plan, { from: CURVE_START, to: minute })
  const passedDay = `${passedCurve} V ${horizon} H 0 Z`

  return (
    <G>
      <G clipPath={`url(#above-${skyId})`}>
        <Path d={passedDay} fill={SKY_WHITE} opacity={light.passedOpacity} />
        <Path
          d={wholeCurve}
          fill="none"
          opacity={0.32}
          stroke={light.ink}
          strokeWidth={1.5}
        />
        <Path
          d={passedCurve}
          fill="none"
          opacity={0.8}
          stroke={light.ink}
          strokeWidth={1.5}
        />
      </G>

      <G clipPath={`url(#below-${skyId})`}>
        <Path
          d={wholeCurve}
          fill="none"
          opacity={0.45}
          stroke={light.ink}
          strokeDasharray="0.1 5"
          strokeLinecap="round"
          strokeWidth={1.75}
        />
      </G>

      <Path
        d={`M 0 ${horizon} H ${plan.width}`}
        opacity={0.3}
        stroke={light.ink}
        strokeWidth={1}
      />
    </G>
  )
}

function MarkSpots({ plan, light, minute, marks, sunRadius }: MarkSpotsProps) {
  const sunMoment = { minute, plan, sunRadius }

  return marks.map(function showSpot(mark) {
    const across = placeAcross(mark.minute, plan.width)
    const down = placeDown(mark.minute, plan)

    return (
      <G key={`${mark.minute} ${mark.label}`}>
        <Path
          d={`M ${across} ${down} V ${plan.height}`}
          opacity={0.28}
          stroke={light.ink}
          strokeWidth={1}
        />
        <Circle
          cx={across}
          cy={down}
          fill={pickSpotFill(mark.minute <= minute, light)}
          opacity={measureSpotOpacity(mark.minute, sunMoment)}
          r={3.5}
          stroke={light.ink}
          strokeWidth={1.5}
        />
      </G>
    )
  })
}

function Moon({ light, radius, skyId }: MoonProps) {
  const shadeWidth = radius * 0.3

  const litSide = [
    `M 0 ${-radius}`,
    `A ${radius} ${radius} 0 0 1 0 ${radius}`,
    `A ${shadeWidth} ${radius} 0 0 0 0 ${-radius}`,
    'Z',
  ].join(' ')

  return (
    <G rotation={-28}>
      <Circle fill={`url(#moon-${skyId})`} r={radius * GLOW_SPREAD} />
      <Circle fill={light.low} r={radius} />
      <Path d={litSide} fill={MOON_LIGHT} />
    </G>
  )
}

const GLOW_SPREAD = 4.5
const MINUTES_BETWEEN_POINTS = 10

// The curve runs on past midnight on both sides, to the edges of the sky.
const CURVE_START = -MINUTES_IN_DAY / 4
const CURVE_END = MINUTES_IN_DAY * 1.25

const STARS = [
  { across: 0.05, down: 0.25, radius: 0.7, brightness: 0.8 },
  { across: 0.11, down: 0.44, radius: 0.5, brightness: 0.6 },
  { across: 0.17, down: 0.21, radius: 1, brightness: 0.9 },
  { across: 0.24, down: 0.36, radius: 0.5, brightness: 0.5 },
  { across: 0.33, down: 0.22, radius: 0.6, brightness: 0.7 },
  { across: 0.39, down: 0.42, radius: 0.8, brightness: 0.7 },
  { across: 0.51, down: 0.33, radius: 0.5, brightness: 0.6 },
  { across: 0.57, down: 0.46, radius: 0.6, brightness: 0.5 },
  { across: 0.66, down: 0.2, radius: 0.6, brightness: 0.7 },
  { across: 0.74, down: 0.24, radius: 1, brightness: 0.8 },
  { across: 0.81, down: 0.34, radius: 0.7, brightness: 0.8 },
  { across: 0.89, down: 0.22, radius: 0.5, brightness: 0.6 },
  { across: 0.95, down: 0.38, radius: 0.9, brightness: 0.8 },
]

function drawCurve(plan: SkyPlan, { from, to }: CurveStretch): string {
  const points: string[] = []
  let minute = from

  while (minute < to) {
    points.push(writePoint(plan, minute))
    minute += MINUTES_BETWEEN_POINTS
  }

  points.push(writePoint(plan, to))

  return `M ${points.join(' L ')}`
}

function writePoint(plan: SkyPlan, minute: number): string {
  const across = placeAcross(minute, plan.width)
  const down = placeDown(minute, plan)

  return `${across.toFixed(2)} ${down.toFixed(2)}`
}

function pickSpotFill(isPassed: boolean, light: SkyLight): string {
  if (isPassed) {
    return light.ink
  }

  return light.low
}
