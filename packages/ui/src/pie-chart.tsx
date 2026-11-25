import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { G, Line, Path, Text as SliceLabel } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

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

interface DrawnSlice {
  amount: number
  color: string
  name: string
  path: string
  spot: LabelSpot
}

interface PieChartNamesProps {
  isVisible: boolean
  slices: readonly (DrawnSlice | null)[]
}

interface PieChartLegendRowProps {
  slice: DrawnSlice
}

interface PieChartLegendProps {
  isVisible: boolean
  slices: readonly (DrawnSlice | null)[]
}

function showSlice(slice: DrawnSlice | null) {
  const isMissing = slice == null

  if (isMissing) {
    return null
  }

  const isPathEmpty = slice.path == ''

  if (isPathEmpty) {
    return null
  }

  // evenodd cuts the inner loop out when the slice is a full donut.
  return (
    <Path
      key={slice.name}
      d={slice.path}
      fill={slice.color}
      fillRule="evenodd"
      stroke={slice.color}
      strokeLinejoin="round"
      strokeWidth={sliceStrokeWidth}
    />
  )
}

function showSliceName(slice: DrawnSlice | null) {
  const isMissing = slice == null

  if (isMissing) {
    return null
  }

  const isPathEmpty = slice.path == ''

  if (isPathEmpty) {
    return null
  }

  return (
    <G key={slice.name}>
      <Line
        stroke={slice.color}
        strokeWidth={sliceStrokeWidth}
        x1={slice.spot.startLeft}
        x2={slice.spot.endLeft}
        y1={slice.spot.startTop}
        y2={slice.spot.endTop}
      />

      <SliceLabel
        alignmentBaseline="middle"
        fill={theme.foreground}
        fontSize={theme.labelSize}
        textAnchor="middle"
        x={slice.spot.nameLeft}
        y={slice.spot.nameTop}
      >
        {slice.name}
      </SliceLabel>
    </G>
  )
}

function PieChartNames({ isVisible, slices }: PieChartNamesProps) {
  const isHidden = isVisible == false

  if (isHidden) {
    return null
  }

  return <G>{slices.map(showSliceName)}</G>
}

function PieChartLegendRow({ slice }: PieChartLegendRowProps) {
  const dotLook = { backgroundColor: slice.color }

  return (
    <View style={looks.legendRow}>
      <View style={[looks.dot, dotLook]} />
      <Text style={looks.legendName}>{slice.name}</Text>
      <Text style={looks.legendAmount}>{slice.amount}</Text>
    </View>
  )
}

function showLegendRow(slice: DrawnSlice | null) {
  const isMissing = slice == null

  if (isMissing) {
    return null
  }

  return <PieChartLegendRow key={slice.name} slice={slice} />
}

function PieChartLegend({ isVisible, slices }: PieChartLegendProps) {
  const isHidden = isVisible == false

  if (isHidden) {
    return null
  }

  return <View style={looks.legend}>{slices.map(showLegendRow)}</View>
}

export function PieChart({
  slices,
  layout = 'pie',
  style,
  entrance = 'rise',
}: PieChartProps) {
  const side = readChartSide(layout)
  const outerRadius = readOuterRadius(layout, side)
  const innerRadius = readInnerRadius(layout, outerRadius)
  const center = side / 2

  const amounts = slices.map(readSliceAmount)
  const turns = readSliceAngles(amounts)
  const chartLabel = readChartLabel(slices)

  const isLabeled = layout == 'labeled'
  const isLegend = layout == 'legend'

  function drawSlice(slice: PieSlice, sliceIndex: number): DrawnSlice | null {
    const turn = turns[sliceIndex]

    const isTurnMissing = turn == null

    if (isTurnMissing) {
      return null
    }

    const geometry: SliceGeometry = {
      center,
      endDegrees: turn.endDegrees,
      innerRadius,
      outerRadius,
      startDegrees: turn.startDegrees,
    }

    const path = readSlicePath(geometry)
    const spot = readLabelSpot(geometry)
    const color = readSliceColor(sliceIndex)

    return {
      amount: slice.amount,
      color,
      name: slice.name,
      path,
      spot,
    }
  }

  const drawnSlices = slices.map(drawSlice)

  return (
    <Entrance preset={entrance}>
      <View
        accessibilityLabel={chartLabel}
        accessible={true}
        style={[looks.chart, style]}
      >
        <Svg height={side} width={side}>
          {drawnSlices.map(showSlice)}
          <PieChartNames isVisible={isLabeled} slices={drawnSlices} />
        </Svg>

        <PieChartLegend isVisible={isLegend} slices={drawnSlices} />
      </View>
    </Entrance>
  )
}
const legendDotRadius = 4
const legendDotSide = legendDotRadius + legendDotRadius

const looks = StyleSheet.create({
  chart: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  legend: {
    gap: theme.captionGap,
  },
  legendRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.actionGap,
  },
  dot: {
    borderRadius: legendDotRadius,
    height: legendDotSide,
    width: legendDotSide,
  },
  legendName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  legendAmount: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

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

function readSliceColor(sliceIndex: number): string {
  const sliceColorCount = 4
  const colorSlot = sliceIndex % sliceColorCount

  const isPrimary = colorSlot == 0

  if (isPrimary) {
    return theme.primary
  }

  const isForeground = colorSlot == 1

  if (isForeground) {
    return theme.foreground
  }

  const isMuted = colorSlot == 2

  if (isMuted) {
    return theme.mutedForeground
  }

  return theme.border
}

function readChartSide(layout: PieChartLayout): number {
  const pieSide = 240
  const labeledSide = 400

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
