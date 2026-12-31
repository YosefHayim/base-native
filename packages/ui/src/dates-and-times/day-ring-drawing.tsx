import { useId } from 'react'
import { Platform } from 'react-native'
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT } from '../design/light-and-shade'
import type { DayRange } from './day-ring-time'
import { readAngleOfTime, readLength } from './day-ring-time'
import { MINUTES_IN_DAY } from './time-units'

interface DayRingDrawingProps {
  range: DayRange
  side: number
}

interface RingPoint {
  angle: number
  radius: number
  middle: number
}

interface RingArc {
  range: DayRange
  radius: number
  middle: number
}

// Light and shadow fall the same way whatever the design is.
const SHADOW = '#000000'

export const BAND_WIDTH = 40

const QUARTER = 15
const QUARTERS_PER_DAY = MINUTES_IN_DAY / QUARTER
const HOUR_NUMBERS = [0, 6, 12, 18]

// Drawn words in a browser fall back to a serif face, unlike the text around.
const NUMBER_FONT = Platform.select({ web: 'system-ui, sans-serif' })

export function readBandRadius(side: number): number {
  return side / 2 - BAND_WIDTH / 2 - 8
}

// Rounded, so a page built ahead of time has the same numbers as the browser.
export function readRingPlace({ angle, radius, middle }: RingPoint) {
  const radians = (angle * Math.PI) / 180
  const across = middle + Math.sin(radians) * radius
  const down = middle - Math.cos(radians) * radius

  return {
    across: Math.round(across * 100) / 100,
    down: Math.round(down * 100) / 100,
  }
}

function writeArc({ range, radius, middle }: RingArc): string {
  const startAngle = readAngleOfTime(range.start)
  const sweep = readAngleOfTime(readLength(range))
  const from = readRingPlace({ angle: startAngle, radius, middle })
  const to = readRingPlace({ angle: startAngle + sweep, radius, middle })

  let isLongWay = 0

  if (sweep > 180) {
    isLongWay = 1
  }

  return `M${from.across} ${from.down}A${radius} ${radius} 0 ${isLongWay} 1 ${to.across} ${to.down}`
}

export function DayRingDrawing({ range, side }: DayRingDrawingProps) {
  const design = useDesign()
  const toneId = `day-ring-tone-${useId().split(':').join('')}`

  const middle = side / 2
  const radius = readBandRadius(side)
  const inside = radius - BAND_WIDTH / 2
  const band = writeArc({ range, radius, middle })
  const shine = writeArc({ range, radius: radius + 11, middle })
  const shade = writeArc({ range, radius: radius - 16, middle })

  const quarters = Array.from(
    { length: QUARTERS_PER_DAY },
    function readQuarter(_empty, index) {
      return index * QUARTER
    },
  )

  const length = readLength(range)
  const gripTimes = quarters.filter(function isWellInside(minute) {
    const fromStart = (minute - range.start + MINUTES_IN_DAY) % MINUTES_IN_DAY

    return fromStart > 75 && fromStart < length - 75
  })

  return (
    <Svg height={side} viewBox={`0 0 ${side} ${side}`} width={side}>
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={toneId}
          x1={middle}
          x2={middle}
          y1={0}
          y2={side}
        >
          <Stop offset="0" stopColor={SHADOW} stopOpacity={0.18} />
          <Stop offset="0.5" stopColor={SHADOW} stopOpacity={0.02} />
          <Stop offset="0.5" stopColor={LIGHT} stopOpacity={0} />
          <Stop offset="1" stopColor={LIGHT} stopOpacity={0.09} />
        </LinearGradient>
      </Defs>

      <Circle
        cx={middle}
        cy={middle}
        fill="none"
        r={radius}
        stroke={design.secondary}
        strokeWidth={BAND_WIDTH + 8}
      />
      <Circle
        cx={middle}
        cy={middle}
        fill="none"
        r={radius}
        stroke={`url(#${toneId})`}
        strokeWidth={BAND_WIDTH + 8}
      />

      {quarters.map(function drawMark(minute) {
        const angle = readAngleOfTime(minute)
        const isHour = minute % 60 == 0

        let reach = 3
        let opacity = 0.35

        if (isHour) {
          reach = 6
          opacity = 0.75
        }

        const outer = readRingPlace({ angle, radius: inside - 9, middle })
        const inner = readRingPlace({
          angle,
          radius: inside - 9 - reach,
          middle,
        })

        return (
          <Line
            key={minute}
            opacity={opacity}
            stroke={design.mutedForeground}
            strokeWidth={1}
            x1={outer.across}
            x2={inner.across}
            y1={outer.down}
            y2={inner.down}
          />
        )
      })}

      {HOUR_NUMBERS.map(function drawNumber(hour) {
        const angle = readAngleOfTime(hour * 60)
        const place = readRingPlace({ angle, radius: inside - 25, middle })

        return (
          <SvgText
            fill={design.mutedForeground}
            fontFamily={NUMBER_FONT}
            fontSize={11}
            fontWeight="500"
            key={hour}
            textAnchor="middle"
            x={place.across}
            y={place.down + 4}
          >
            {String(hour)}
          </SvgText>
        )
      })}

      <Path
        d={band}
        fill="none"
        opacity={0.08}
        stroke={SHADOW}
        strokeLinecap="round"
        strokeWidth={BAND_WIDTH + 6}
        transform="translate(0 4)"
      />
      <Path
        d={band}
        fill="none"
        opacity={0.16}
        stroke={SHADOW}
        strokeLinecap="round"
        strokeWidth={BAND_WIDTH}
        transform="translate(0 2)"
      />
      <Path
        d={band}
        fill="none"
        stroke={design.primary}
        strokeLinecap="round"
        strokeWidth={BAND_WIDTH}
      />
      <Path
        d={shine}
        fill="none"
        opacity={0.12}
        stroke={LIGHT}
        strokeLinecap="round"
        strokeWidth={4}
      />
      <Path
        d={shade}
        fill="none"
        opacity={0.1}
        stroke={SHADOW}
        strokeLinecap="round"
        strokeWidth={3}
      />

      {gripTimes.map(function drawGrip(minute) {
        const angle = readAngleOfTime(minute)
        const outer = readRingPlace({ angle, radius: radius + 7, middle })
        const inner = readRingPlace({ angle, radius: radius - 7, middle })

        return (
          <Line
            key={minute}
            opacity={0.4}
            stroke={design.primaryForeground}
            strokeLinecap="round"
            strokeWidth={1.5}
            x1={outer.across}
            x2={inner.across}
            y1={outer.down}
            y2={inner.down}
          />
        )
      })}
    </Svg>
  )
}
