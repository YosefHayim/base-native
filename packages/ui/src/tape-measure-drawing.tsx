import { useId } from 'react'
import { Platform } from 'react-native'
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Mask,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg'

import { listNearTicks, readTickValue } from './tape-measure-scale'

export type TapeMeasureLayout = 'horizontal' | 'vertical'

interface TapeDrawingProps {
  layout: TapeMeasureLayout
  length: number
  position: number
  step: number
  majorEvery: number
  formatTick: (value: number) => string
  isRightToLeft: boolean
  accent: string
}

// A span on the tape: "along" counts from the case side, "across" over it.
interface Span {
  along: number
  across: number
  long: number
  wide: number
}

// The steel, the enamel and the case are real things with their own colors.
const ENAMEL = '#f6f2e6'
const ENAMEL_SHADE = '#c9c3b0'
const ENAMEL_LIGHT = '#fffdf6'
const PRINT_INK = '#1f1d18'
const CASE_LIGHT = '#5b5e66'
const CASE_DARK = '#1d1e22'
const CHROME_LIGHT = '#f4f5f7'
const CHROME_DARK = '#8b8f98'
const SHADOW = '#000000'

export const STAGE_ACROSS = 104
export const CASE_LONG = 88
export const STEP_PIXELS = 9
const TAPE_START = 20
const TAPE_WIDE = 58
const HOOK_LONG = 7
const MARKER_ROOM = 80
const FADE_LONG = 44
// A number this close to the far end would be cut in two.
const NUMBER_ROOM = 14
// Drawn text takes the browser's serif unless it is told. A phone's own is right.
const NUMBER_FONT = Platform.select({ web: 'system-ui, sans-serif' })

export function readMarkerAlong(length: number): number {
  const middle = (length + CASE_LONG) / 2

  // On a narrow phone the figure and its unit still need room past the marker.
  return Math.min(middle, length - MARKER_ROOM)
}

export function TapeDrawing({
  layout,
  length,
  position,
  step,
  majorEvery,
  formatTick,
  isRightToLeft,
  accent,
}: TapeDrawingProps) {
  const ownId = useId().split(':').join('')
  const enamelId = `tape-enamel-${ownId}`
  const caseId = `tape-case-${ownId}`
  const chromeId = `tape-chrome-${ownId}`
  const isVertical = layout == 'vertical'
  const fadeId = `tape-fade-${ownId}`
  const maskId = `tape-mask-${ownId}`

  const marker = readMarkerAlong(length)
  const zeroAlong = marker + (position / step) * STEP_PIXELS
  const tapeEnd = Math.min(zeroAlong, length + 10)

  const ticks = listNearTicks({
    position,
    step,
    ticksBefore: Math.ceil((length - marker) / STEP_PIXELS) + 2,
    ticksAfter: Math.ceil(marker / STEP_PIXELS) + 2,
  })

  function placeAlong(along: number): number {
    if (isVertical) {
      return length - along
    }

    if (isRightToLeft) {
      return length - along
    }

    return along
  }

  function placeSpan({ along, across, long, wide }: Span) {
    const startAlong = placeAlong(along)
    const endAlong = placeAlong(along + long)
    const nearAlong = Math.min(startAlong, endAlong)

    if (isVertical) {
      return { x: across, y: nearAlong, width: wide, height: long }
    }

    return { x: nearAlong, y: across, width: long, height: wide }
  }

  function placePoint(along: number, across: number) {
    if (isVertical) {
      return { x: across, y: placeAlong(along) }
    }

    return { x: placeAlong(along), y: across }
  }

  function isOutOfTheCase(tick: number) {
    return zeroAlong - tick * STEP_PIXELS > CASE_LONG
  }

  function drawTick(tick: number) {
    const tickValue = readTickValue(tick, step)
    const along = zeroAlong - tick * STEP_PIXELS
    const isNumbered = tick % majorEvery == 0
    const isWhole =
      along > CASE_LONG + NUMBER_ROOM && along < length - NUMBER_ROOM
    const isHalf = tick % (majorEvery / 2) == 0
    let reach = 9
    let thickness = 0.8

    if (isHalf) {
      reach = 15
      thickness = 1
    }

    if (isNumbered) {
      reach = 20
      thickness = 1.5
    }

    const from = placePoint(along, TAPE_START)
    const to = placePoint(along, TAPE_START + reach)
    let numberPlace = placePoint(along, TAPE_START + 40)

    if (isVertical) {
      numberPlace = placePoint(along, TAPE_START + 37)
      numberPlace.y += 5
    }

    return (
      <G key={tick}>
        <Line
          stroke={PRINT_INK}
          strokeWidth={thickness}
          x1={from.x}
          x2={to.x}
          y1={from.y}
          y2={to.y}
        />
        {isNumbered && isWhole && tick > 0 && (
          <SvgText
            fill={PRINT_INK}
            fontFamily={NUMBER_FONT}
            fontSize={14}
            fontWeight="600"
            textAnchor="middle"
            x={numberPlace.x}
            y={numberPlace.y}
          >
            {formatTick(tickValue)}
          </SvgText>
        )}
      </G>
    )
  }

  let width = length
  let height = STAGE_ACROSS
  let curveEnd = { x2: '0', y2: '1' }

  if (isVertical) {
    width = STAGE_ACROSS
    height = length
    curveEnd = { x2: '1', y2: '0' }
  }

  const tape = placeSpan({
    along: CASE_LONG - 12,
    across: TAPE_START,
    long: Math.max(tapeEnd - CASE_LONG + 12, 0),
    wide: TAPE_WIDE,
  })

  const tapeShadow = placeSpan({
    along: CASE_LONG - 12,
    across: TAPE_START + 7,
    long: Math.max(tapeEnd - CASE_LONG + 12, 0),
    wide: TAPE_WIDE,
  })

  const hook = placeSpan({
    along: zeroAlong,
    across: TAPE_START - 4,
    long: HOOK_LONG,
    wide: TAPE_WIDE + 8,
  })

  const body = placeSpan({ along: 8, across: 6, long: 80, wide: 90 })
  const bodyShadow = placeSpan({ along: 10, across: 11, long: 81, wide: 90 })
  const mouth = placeSpan({
    along: CASE_LONG - 4,
    across: TAPE_START - 3,
    long: 8,
    wide: TAPE_WIDE + 6,
  })
  const hub = placePoint(48, 51)
  const lock = placeSpan({ along: 34, across: 2, long: 28, wide: 8 })
  const pointerTip = placePoint(marker, TAPE_START - 2)
  const pointerStart = placePoint(marker - 6, TAPE_START - 11)
  const pointerEnd = placePoint(marker + 6, TAPE_START - 11)
  const pointer = `M${pointerStart.x} ${pointerStart.y}L${pointerEnd.x} ${pointerEnd.y}L${pointerTip.x} ${pointerTip.y}Z`

  // Through the printed lines only, so it never runs through a number.
  const markerStart = placePoint(marker, TAPE_START - 10)
  const markerEnd = placePoint(marker, TAPE_START + 23)
  const markerPlace = {
    x1: markerStart.x,
    x2: markerEnd.x,
    y1: markerStart.y,
    y2: markerEnd.y,
  }

  const fadeStart = placePoint(length - FADE_LONG, 0)
  const fadeEnd = placePoint(length, 0)
  let fadeLine = { x1: fadeStart.x, x2: fadeEnd.x, y1: 0, y2: 0 }

  if (isVertical) {
    fadeLine = { x1: 0, x2: 0, y1: fadeStart.y, y2: fadeEnd.y }
  }

  return (
    <Svg height={height} width={width}>
      <Defs>
        <LinearGradient id={enamelId} x1="0" y1="0" {...curveEnd}>
          <Stop offset="0" stopColor={ENAMEL_SHADE} />
          <Stop offset="0.28" stopColor={ENAMEL_LIGHT} />
          <Stop offset="0.6" stopColor={ENAMEL} />
          <Stop offset="1" stopColor={ENAMEL_SHADE} />
        </LinearGradient>
        <LinearGradient id={caseId} x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor={CASE_LIGHT} />
          <Stop offset="0.55" stopColor="#32343a" />
          <Stop offset="1" stopColor={CASE_DARK} />
        </LinearGradient>
        <LinearGradient id={chromeId} x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor={CHROME_LIGHT} />
          <Stop offset="1" stopColor={CHROME_DARK} />
        </LinearGradient>
        {/* In a mask white shows and black hides. */}
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={fadeId}
          {...fadeLine}
        >
          <Stop offset="0" stopColor="#ffffff" />
          <Stop offset="1" stopColor="#000000" />
        </LinearGradient>
        <Mask
          height={height}
          id={maskId}
          maskUnits="userSpaceOnUse"
          width={width}
          x={0}
          y={0}
        >
          <Rect fill={`url(#${fadeId})`} height={height} width={width} />
        </Mask>
      </Defs>

      <G mask={`url(#${maskId})`}>
        <Rect {...tapeShadow} fill={SHADOW} opacity={0.1} />
        <Rect {...tape} fill={`url(#${enamelId})`} />
        {ticks.filter(isOutOfTheCase).map(drawTick)}
        {zeroAlong < length && (
          <Rect {...hook} fill={`url(#${chromeId})`} rx={2} />
        )}
      </G>

      <Line
        {...markerPlace}
        stroke={SHADOW}
        strokeLinecap="round"
        strokeOpacity={0.6}
        strokeWidth={3}
      />
      <Line
        {...markerPlace}
        stroke={accent}
        strokeLinecap="round"
        strokeWidth={1.5}
      />
      <Path
        d={pointer}
        fill={accent}
        stroke={accent}
        strokeLinejoin="round"
        strokeWidth={2}
      />

      <Rect {...bodyShadow} fill={SHADOW} opacity={0.18} rx={24} />
      <Rect {...lock} fill={`url(#${chromeId})`} rx={4} />
      <Rect {...body} fill={`url(#${caseId})`} rx={22} />
      <Rect
        {...body}
        fill="none"
        rx={22}
        stroke="#ffffff"
        strokeOpacity={0.16}
      />
      <Circle cx={hub.x} cy={hub.y} fill={CASE_DARK} r={25} />
      <Circle cx={hub.x} cy={hub.y} fill={`url(#${chromeId})`} r={21} />
      <Circle
        cx={hub.x}
        cy={hub.y}
        fill={`url(#${caseId})`}
        r={16}
        stroke={accent}
        strokeWidth={1.5}
      />
      <Rect {...mouth} fill={`url(#${chromeId})`} rx={3} />
    </Svg>
  )
}
