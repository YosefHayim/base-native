import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { G, Line, Path, Text as SliceLabel } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import {
  type GlideChange,
  mixAmounts,
  mixNumbers,
  useGlide,
} from '../hooks/use-glide'
import { Entrance, type EntrancePreset } from '../motion/entrance'

export interface PieSlice {
  amount: number
  name: string
}

export type PieChartLayout = 'pie' | 'donut' | 'legend' | 'labeled'

interface PieChartProps {
  slices: readonly PieSlice[]
  layout?: PieChartLayout
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CirclePoint {
  left: number
  top: number
}

interface SliceGeometry {
  center: number
  endDegrees: number
  innerRadius: number
  outerRadius: number
  startDegrees: number
}

interface ArcCommand {
  end: CirclePoint
  largeArc: 0 | 1
  radius: number
  sweep: 0 | 1
}

interface LabelSpot {
  endLeft: number
  endTop: number
  nameLeft: number
  nameTop: number
  startLeft: number
  startTop: number
}

// How the slices stand at one moment.
interface PieMoment {
  // The part of the whole that every slice takes.
  shares: readonly number[]
  // How well its name can be seen, from 0 to 1.
  nameStrengths: readonly number[]
  // How far the whole pie is open, from 0 to 1.
  opened: number
}

interface DrawnSlice {
  amount: number
  strength: number
  nameStrength: number
  // It was taken away and still closes, so it has no name any more.
  isGone: boolean
  name: string
  path: string
  spot: LabelSpot
}

interface PieChartNamesProps {
  isVisible: boolean
  slices: readonly (DrawnSlice | null)[]
}

interface PieChartSlicesProps {
  slices: readonly (DrawnSlice | null)[]
}

interface PieChartLegendRowProps {
  slice: DrawnSlice
}

interface PieChartLegendProps {
  isVisible: boolean
  slices: readonly (DrawnSlice | null)[]
}

function PieChartSlices({ slices }: PieChartSlicesProps) {
  const design = useDesign()

  return (
    <G>
      {slices.map(function showSlice(slice) {
        if (slice == null || slice.path == '') {
          return null
        }

        // evenodd cuts the inner loop out when the slice is a full donut.
        return (
          <Path
            key={slice.name}
            d={slice.path}
            fill={design.primary}
            fillOpacity={slice.strength}
            fillRule="evenodd"
            stroke={design.background}
            strokeLinejoin="round"
            strokeWidth={sliceGapWidth}
          />
        )
      })}
    </G>
  )
}

function PieChartNames({ isVisible, slices }: PieChartNamesProps) {
  const design = useDesign()
  const isHidden = isVisible == false

  if (isHidden) {
    return null
  }

  return (
    <G>
      {slices.map(function showSliceName(slice) {
        if (slice == null || slice.path == '' || slice.isGone) {
          return null
        }

        return (
          <G key={slice.name} opacity={slice.nameStrength}>
            <Line
              stroke={design.primaryInk}
              strokeOpacity={slice.strength}
              strokeWidth={sliceStrokeWidth}
              x1={slice.spot.startLeft}
              x2={slice.spot.endLeft}
              y1={slice.spot.startTop}
              y2={slice.spot.endTop}
            />

            <SliceLabel
              alignmentBaseline="middle"
              fill={design.foreground}
              fontSize={design.labelSize}
              textAnchor="middle"
              x={slice.spot.nameLeft}
              y={slice.spot.nameTop}
            >
              {slice.name}
            </SliceLabel>
          </G>
        )
      })}
    </G>
  )
}

function PieChartLegendRow({ slice }: PieChartLegendRowProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const dotLook = { backgroundColor: design.primary, opacity: slice.strength }

  return (
    <View style={looks.legendRow}>
      <View style={[looks.dot, dotLook]} />
      <Text style={looks.legendName}>{slice.name}</Text>
      <Text style={looks.legendAmount}>{slice.amount}</Text>
    </View>
  )
}

function showLegendRow(slice: DrawnSlice | null) {
  if (slice == null || slice.isGone) {
    return null
  }

  return <PieChartLegendRow key={slice.name} slice={slice} />
}

function PieChartLegend({ isVisible, slices }: PieChartLegendProps) {
  const looks = useLooks(describeLooks)
  const isHidden = isVisible == false

  if (isHidden) {
    return null
  }

  return (
    <View style={[looks.legend, looks.legendWidth]}>
      {slices.map(showLegendRow)}
    </View>
  )
}

export function PieChart({
  slices,
  layout = 'pie',
  style,
  entrance,
}: PieChartProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const widestSide = readChartSide(layout)
  const [side, setSide] = useState(0)

  function measureSide(event: LayoutChangeEvent) {
    setSide(event.nativeEvent.layout.width)
  }

  const callerLook = StyleSheet.flatten(style)
  const boxSpan = readBoxSpan(callerLook, widestSide)

  // These two arrange the drawing and the legend, which sit in the inner view.
  const callerRows = {
    alignItems: callerLook?.alignItems ?? 'flex-start',
    gap: callerLook?.gap ?? design.dialogGap,
  }

  const outerRadius = readOuterRadius(layout, side)
  const innerRadius = readInnerRadius(layout, outerRadius)
  const center = side / 2

  // Nothing is drawn at a guessed size. The room is there from the start.
  const isMeasured = side > 0
  const target = describePie(slices)
  const moment = useGlide({
    start: { ...target, opened: 0 },
    target,
    mix: mixPies,
    ready: isMeasured,
  })
  const turns = readSliceAngles(moment.shares)
  const chartLabel = readChartLabel(slices)

  const isLabeled = layout == 'labeled'
  const isLegend = layout == 'legend'

  function drawSlice(turn: SliceTurn, sliceIndex: number): DrawnSlice {
    const slice = slices[sliceIndex] ?? {
      name: `gone-${sliceIndex}`,
      amount: 0,
    }

    const geometry: SliceGeometry = {
      center,
      endDegrees: turn.endDegrees * moment.opened,
      innerRadius,
      outerRadius,
      startDegrees: turn.startDegrees * moment.opened,
    }

    const path = readSlicePath(geometry)
    const spot = readLabelSpot(geometry)
    const strength = readSliceStrength(sliceIndex)

    return {
      amount: slice.amount,
      strength,
      nameStrength: moment.nameStrengths[sliceIndex] ?? 0,
      isGone: sliceIndex >= slices.length,
      name: slice.name,
      path,
      spot,
    }
  }

  const drawnSlices = turns.map(drawSlice)

  return (
    <Entrance preset={entrance} style={[looks.chart, boxSpan, style]}>
      <View
        accessibilityLabel={chartLabel}
        accessible={true}
        style={[looks.drawing, callerRows]}
      >
        <View
          onLayout={measureSide}
          style={[looks.square, { maxWidth: widestSide }]}
        >
          {isMeasured && (
            <Svg height={side} width={side}>
              <PieChartSlices slices={drawnSlices} />
              <PieChartNames isVisible={isLabeled} slices={drawnSlices} />
            </Svg>
          )}
        </View>

        <PieChartLegend isVisible={isLegend} slices={drawnSlices} />
      </View>
    </Entrance>
  )
}
const legendDotRadius = 4
const legendDotSide = legendDotRadius + legendDotRadius

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    chart: {
      width: '100%',
    },
    drawing: {
      width: '100%',
      flexGrow: 1,
    },
    square: {
      width: '100%',
      aspectRatio: 1,
    },
    legend: {
      gap: design.captionGap,
    },
    legendRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: design.actionGap,
    },
    dot: {
      borderRadius: legendDotRadius,
      height: legendDotSide,
      width: legendDotSide,
    },
    legendWidth: {
      width: '100%',
      maxWidth: 240,
    },
    legendName: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    legendAmount: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

function readSvgNumber(coordinate: number): string {
  const decimalScale = 100
  const scaled = coordinate * decimalScale
  const rounded = Math.round(scaled)

  return String(rounded / decimalScale)
}

function readCirclePoint(
  center: number,
  radius: number,
  degrees: number,
): CirclePoint {
  // 0 degrees is the top, and degrees increase clockwise.
  const fullTurnDegrees = 360
  const turnShare = degrees / fullTurnDegrees
  const radians = turnShare * Math.PI * 2
  const across = Math.sin(radians)
  const up = Math.cos(radians)

  return {
    left: center + radius * across,
    top: center - radius * up,
  }
}

function readMoveCommand(point: CirclePoint): string {
  const left = readSvgNumber(point.left)
  const top = readSvgNumber(point.top)

  return `M ${left} ${top}`
}

function readLineCommand(point: CirclePoint): string {
  const left = readSvgNumber(point.left)
  const top = readSvgNumber(point.top)

  return `L ${left} ${top}`
}

function readArcCommand(arc: ArcCommand): string {
  const radiusNumber = readSvgNumber(arc.radius)
  const endLeft = readSvgNumber(arc.end.left)
  const endTop = readSvgNumber(arc.end.top)

  const radii = `${radiusNumber} ${radiusNumber}`
  const flags = `0 ${arc.largeArc} ${arc.sweep}`
  const endPoint = `${endLeft} ${endTop}`

  return `A ${radii} ${flags} ${endPoint}`
}

function readLargeArcFlag(startDegrees: number, endDegrees: number): 0 | 1 {
  const sweep = endDegrees - startDegrees
  const halfTurnDegrees = 180
  const isLargeArc = sweep > halfTurnDegrees

  if (isLargeArc) {
    return 1
  }

  return 0
}

function readCircleLoop(center: number, radius: number, sweep: 0 | 1): string {
  const start = readCirclePoint(center, radius, 0)
  const halfTurnDegrees = 180
  const mid = readCirclePoint(center, radius, halfTurnDegrees)

  const move = readMoveCommand(start)
  const firstArc = readArcCommand({
    end: mid,
    largeArc: 1,
    radius,
    sweep,
  })

  const secondArc = readArcCommand({
    end: start,
    largeArc: 1,
    radius,
    sweep,
  })

  return `${move} ${firstArc} ${secondArc}`
}

function readClosedRingPath(slice: SliceGeometry): string {
  const outer = readCircleLoop(slice.center, slice.outerRadius, 1)
  const isDisk = slice.innerRadius == 0

  if (isDisk) {
    return outer
  }

  const inner = readCircleLoop(slice.center, slice.innerRadius, 0)

  return `${outer} ${inner}`
}

function readPieSlicePath(slice: SliceGeometry): string {
  const start = readCirclePoint(
    slice.center,
    slice.outerRadius,
    slice.startDegrees,
  )
  const end = readCirclePoint(slice.center, slice.outerRadius, slice.endDegrees)

  const largeArc = readLargeArcFlag(slice.startDegrees, slice.endDegrees)
  const centerPoint = { left: slice.center, top: slice.center }
  const move = readMoveCommand(centerPoint)
  const line = readLineCommand(start)
  const arc = readArcCommand({
    end,
    largeArc,
    radius: slice.outerRadius,
    sweep: 1,
  })

  return `${move} ${line} ${arc} Z`
}

function readDonutSlicePath(slice: SliceGeometry): string {
  const outerStart = readCirclePoint(
    slice.center,
    slice.outerRadius,
    slice.startDegrees,
  )
  const outerEnd = readCirclePoint(
    slice.center,
    slice.outerRadius,
    slice.endDegrees,
  )

  const innerEnd = readCirclePoint(
    slice.center,
    slice.innerRadius,
    slice.endDegrees,
  )
  const innerStart = readCirclePoint(
    slice.center,
    slice.innerRadius,
    slice.startDegrees,
  )

  const largeArc = readLargeArcFlag(slice.startDegrees, slice.endDegrees)
  const move = readMoveCommand(outerStart)
  const outerArc = readArcCommand({
    end: outerEnd,
    largeArc,
    radius: slice.outerRadius,
    sweep: 1,
  })

  const line = readLineCommand(innerEnd)
  const innerArc = readArcCommand({
    end: innerStart,
    largeArc,
    radius: slice.innerRadius,
    sweep: 0,
  })

  return `${move} ${outerArc} ${line} ${innerArc} Z`
}

function readSlicePath(slice: SliceGeometry): string {
  const sweep = slice.endDegrees - slice.startDegrees

  const isEmptySweep = sweep == 0

  if (isEmptySweep) {
    return ''
  }

  const fullTurnDegrees = 360
  const isFullTurn = sweep >= fullTurnDegrees

  if (isFullTurn) {
    return readClosedRingPath(slice)
  }

  const isDonut = slice.innerRadius > 0

  if (isDonut) {
    return readDonutSlicePath(slice)
  }

  return readPieSlicePath(slice)
}

function readLabelSpot(slice: SliceGeometry): LabelSpot {
  const sweep = slice.endDegrees - slice.startDegrees
  const halfSweep = sweep / 2
  const midDegrees = slice.startDegrees + halfSweep

  const leaderGap = 8
  const nameRadius = slice.outerRadius + labelGap
  const leaderRadius = slice.outerRadius + leaderGap

  const namePoint = readCirclePoint(slice.center, nameRadius, midDegrees)
  const leaderStart = readCirclePoint(
    slice.center,
    slice.outerRadius,
    midDegrees,
  )
  const leaderEnd = readCirclePoint(slice.center, leaderRadius, midDegrees)

  return {
    endLeft: leaderEnd.left,
    endTop: leaderEnd.top,
    nameLeft: namePoint.left,
    nameTop: namePoint.top,
    startLeft: leaderStart.left,
    startTop: leaderStart.top,
  }
}

// Steps of one colour stay apart in light and dark, which design greys do not.
function readSliceStrength(sliceIndex: number): number {
  const sliceStrengths = [1, 0.64, 0.4, 0.2]
  const strength = sliceStrengths[sliceIndex % sliceStrengths.length]

  if (strength == null) {
    return 1
  }

  return strength
}

function readChartSide(layout: PieChartLayout): number {
  const pieSide = 240
  const labeledSide = 340

  const isLabeled = layout == 'labeled'

  if (isLabeled) {
    return labeledSide
  }

  return pieSide
}

function readOuterRadius(layout: PieChartLayout, side: number): number {
  const halfSide = side / 2

  const isLabeled = layout == 'labeled'

  if (isLabeled) {
    const labelMargin = 56

    return halfSide - labelGap - labelMargin
  }

  const edgeInset = 2

  return halfSide - edgeInset
}

function readInnerRadius(layout: PieChartLayout, outerRadius: number): number {
  const isDonut = layout == 'donut'

  if (isDonut) {
    return outerRadius / 2
  }

  return 0
}

function describePie(slices: readonly PieSlice[]): PieMoment {
  const amounts = slices.map(readSliceAmount)
  const total = Math.max(amounts.reduce(addAmount, 0), Number.EPSILON)

  return {
    shares: amounts.map(function readShare(amount) {
      return amount / total
    }),
    nameStrengths: slices.map(function showName() {
      return 1
    }),
    opened: 1,
  }
}

function mixPies({ from, to, share }: GlideChange<PieMoment>): PieMoment {
  return {
    shares: mixAmounts({ from: from.shares, to: to.shares, share }),
    nameStrengths: mixAmounts({
      from: from.nameStrengths,
      to: to.nameStrengths,
      share,
    }),
    opened: mixNumbers({ from: from.opened, to: to.opened, share }),
  }
}

function readSliceAmount(slice: PieSlice): number {
  return slice.amount
}

function readSliceSummary(slice: PieSlice): string {
  return `${slice.name} ${slice.amount}`
}

function readChartLabel(slices: readonly PieSlice[]): string {
  const summaries = slices.map(readSliceSummary)

  return summaries.join(', ')
}

const labelGap = 28
const sliceStrokeWidth = 1
const sliceGapWidth = 2

interface SliceTurn {
  startDegrees: number
  endDegrees: number
}

interface AngleWalk {
  cursor: number
  total: number
  turns: SliceTurn[]
}

function addAmount(total: number, amount: number): number {
  return total + amount
}

function appendSliceTurn(walk: AngleWalk, amount: number): AngleWalk {
  const fullTurnDegrees = 360
  const sweep = (amount * fullTurnDegrees) / walk.total
  const endDegrees = walk.cursor + sweep

  const turn: SliceTurn = {
    startDegrees: walk.cursor,
    endDegrees,
  }
  const turns = walk.turns.concat(turn)

  return {
    cursor: endDegrees,
    total: walk.total,
    turns,
  }
}

// A width from the user replaces the cap, so the frame is the box they see.
export function readBoxSpan(
  callerLook: ViewStyle | null | undefined,
  widestSide: number,
) {
  if (callerLook?.width != null) {
    return null
  }

  return { maxWidth: widestSide }
}

export function readSliceAngles(amounts: readonly number[]): SliceTurn[] {
  const total = amounts.reduce(addAmount, 0)

  const isTotalEmpty = total == 0

  if (isTotalEmpty) {
    return []
  }

  const walked = amounts.reduce(appendSliceTurn, {
    cursor: 0,
    total,
    turns: [],
  })

  return walked.turns
}

prepareLooks(describeLooks)
