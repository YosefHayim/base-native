// How a pie chart works. How it looks is in pie-chart.tsx.
import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { G } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'
import {
  type GlideChange,
  mixAmounts,
  mixNumbers,
  useGlide,
} from '../../hooks/use-glide'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { writeKnownAmount } from '../chart/amounts'

export interface PieSlice {
  amount: number
  name: string
}

export type PieChartLayout = 'pie' | 'donut' | 'legend' | 'labeled'

export interface PieChartProps {
  slices: readonly PieSlice[]
  layout?: PieChartLayout
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The measures of the drawing that change what it looks like.
export interface PieChartSizes {
  widestSide: number
  // The room left free around the pie.
  edge: number
  // The hole of a donut, as a share of the pie, from 0 to 1.
  holeShare: number
  // From the edge of the pie to the middle of a name.
  nameDistance: number
  // From the edge of the pie to the end of the line towards a name.
  leaderLength: number
  // How strong the colour of each slice is, one after the other.
  sliceStrengths: readonly number[]
}

interface PieChartRootProps extends PieChartProps {
  sizes: PieChartSizes
  boxStyle: StyleProp<ViewStyle>
  drawingStyle: StyleProp<ViewStyle>
  squareStyle: StyleProp<ViewStyle>
  children: ReactNode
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

export interface LabelSpot {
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

export interface DrawnSlice {
  amount: number
  strength: number
  nameStrength: number
  // It was taken away and still closes, so it has no name any more.
  isGone: boolean
  name: string
  path: string
  spot: LabelSpot
}

interface SliceTurn {
  startDegrees: number
  endDegrees: number
}

interface AngleWalk {
  cursor: number
  total: number
  turns: SliceTurn[]
}

interface PieDrawing {
  side: number
  layout: PieChartLayout
  slices: readonly DrawnSlice[]
  measureSide: (event: LayoutChangeEvent) => void
  squareStyle: StyleProp<ViewStyle>
}

interface ShowSliceProps {
  children: (slice: DrawnSlice) => ReactNode
}

interface PieChartLegendRowsProps extends ShowSliceProps {
  style: StyleProp<ViewStyle>
}

const SharedPie = createContext<PieDrawing | null>(null)

function usePieDrawing() {
  const drawing = useContext(SharedPie)

  if (drawing == null) {
    throw new Error('A part of a pie chart belongs inside PieChartRoot.')
  }

  return drawing
}

export function PieChartRoot({
  slices,
  layout = 'pie',
  style,
  entrance,
  sizes,
  boxStyle,
  drawingStyle,
  squareStyle,
  children,
}: PieChartRootProps) {
  const design = useDesign()
  const [side, setSide] = useState(0)

  function measureSide(event: LayoutChangeEvent) {
    setSide(event.nativeEvent.layout.width)
  }

  const callerLook = StyleSheet.flatten(style)

  // These two arrange the drawing and the legend, which sit in the inner view.
  const callerRows = {
    alignItems: callerLook?.alignItems ?? 'flex-start',
    gap: callerLook?.gap ?? design.dialogGap,
  }

  const outerRadius = side / 2 - sizes.edge
  const innerRadius = readInnerRadius(layout, outerRadius * sizes.holeShare)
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
    const spot = readLabelSpot(geometry, sizes)
    const strength = readSliceStrength(sizes.sliceStrengths, sliceIndex)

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
  const drawing = {
    side,
    layout,
    slices: drawnSlices,
    measureSide,
    squareStyle: [squareStyle, { maxWidth: sizes.widestSide }],
  }

  return (
    <Entrance preset={entrance} style={boxStyle}>
      <SharedPie value={drawing}>
        <View
          accessibilityLabel={chartLabel}
          accessible={true}
          style={[drawingStyle, callerRows]}
        >
          {children}
        </View>
      </SharedPie>
    </Entrance>
  )
}

// The square the pie is drawn in, as wide as the room it gets.
export function PieChartDrawing({ children }: { children: ReactNode }) {
  const { side, measureSide, squareStyle } = usePieDrawing()

  return (
    <View onLayout={measureSide} style={squareStyle}>
      {side > 0 && (
        <Svg height={side} width={side}>
          {children}
        </Svg>
      )}
    </View>
  )
}

export function PieChartSlices({ children }: ShowSliceProps) {
  const { slices } = usePieDrawing()

  return (
    <G>
      {slices.map(function showSlice(slice) {
        if (slice.path == '') {
          return null
        }

        return <G key={slice.name}>{children(slice)}</G>
      })}
    </G>
  )
}

// The names beside the slices, only in the labeled layout.
export function PieChartNames({ children }: ShowSliceProps) {
  const { layout, slices } = usePieDrawing()

  if (layout != 'labeled') {
    return null
  }

  return (
    <G>
      {slices.map(function showSliceName(slice) {
        if (slice.path == '' || slice.isGone) {
          return null
        }

        return (
          <G key={slice.name} opacity={slice.nameStrength}>
            {children(slice)}
          </G>
        )
      })}
    </G>
  )
}

// The list of the slices, only in the legend layout.
export function PieChartLegend({ style, children }: PieChartLegendRowsProps) {
  const { layout, slices } = usePieDrawing()

  if (layout != 'legend') {
    return null
  }

  return (
    <View style={style}>
      {slices.map(function showRow(slice) {
        if (slice.isGone) {
          return null
        }

        return <View key={slice.name}>{children(slice)}</View>
      })}
    </View>
  )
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

  if (sweep > halfTurnDegrees) {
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

  if (sweep == 0) {
    return ''
  }

  const fullTurnDegrees = 360

  if (sweep >= fullTurnDegrees) {
    return readClosedRingPath(slice)
  }

  const isDonut = slice.innerRadius > 0

  if (isDonut) {
    return readDonutSlicePath(slice)
  }

  return readPieSlicePath(slice)
}

function readLabelSpot(
  slice: SliceGeometry,
  { nameDistance, leaderLength }: PieChartSizes,
): LabelSpot {
  const sweep = slice.endDegrees - slice.startDegrees
  const halfSweep = sweep / 2
  const midDegrees = slice.startDegrees + halfSweep

  const nameRadius = slice.outerRadius + nameDistance
  const leaderRadius = slice.outerRadius + leaderLength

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

function readSliceStrength(
  sliceStrengths: readonly number[],
  sliceIndex: number,
): number {
  const strength = sliceStrengths[sliceIndex % sliceStrengths.length]

  if (strength == null) {
    return 1
  }

  return strength
}

function readInnerRadius(layout: PieChartLayout, holeRadius: number): number {
  if (layout == 'donut') {
    return holeRadius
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

// A slice can't be smaller than nothing, and an unknown one isn't drawn.
function readSliceAmount({ amount }: PieSlice): number {
  if (Number.isFinite(amount)) {
    return Math.max(0, amount)
  }

  return 0
}

function readSliceSummary(slice: PieSlice): string {
  return `${slice.name} ${writeKnownAmount(slice.amount, String)}`
}

function readChartLabel(slices: readonly PieSlice[]): string {
  const summaries = slices.map(readSliceSummary)

  return summaries.join(', ')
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

  if (total == 0) {
    return []
  }

  const walked = amounts.reduce(appendSliceTurn, {
    cursor: 0,
    total,
    turns: [],
  })

  return walked.turns
}
