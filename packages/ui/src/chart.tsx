import { createContext, type ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

interface ChartSeriesLabel {
  label: string
}

export type ChartConfig = Record<string, ChartSeriesLabel>

type ChartIndicator = 'line' | 'dot' | 'dashed'

type IndicatorLook = (typeof looks)['mark'] | (typeof looks)['line']

interface TooltipWordsProps {
  copy: string | undefined
  wordLook: StyleProp<TextStyle>
}

interface ChartLegendNameProps {
  name: string
  swatch?: string
}

interface ChartContainerProps {
  config: ChartConfig
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ChartTooltipProps {
  children: ReactNode
}

interface ChartTooltipContentProps {
  label?: string
  value?: string
  indicator?: ChartIndicator
  style?: StyleProp<ViewStyle>
}

interface ChartLegendProps {
  children: ReactNode
}

interface ChartLegendContentProps {
  names: readonly string[]
  style?: StyleProp<ViewStyle>
}

export interface ChartReading {
  label: string
  amount: number
}

export interface ChartSeries {
  name: string
  readings: readonly ChartReading[]
}

type ChartBarsAxis = 'vertical' | 'horizontal'

interface NamedSwatch {
  name: string
  swatch: string
}

interface PlacedPoint {
  label: string
  x: number
  y: number
}

interface PlacedTick {
  label: string
  name: string
  offset: number
}

interface NamedTick {
  label: string
  name: string
}

interface DrawnLine {
  name: string
  path: string
  swatch: string
}

interface DrawnDot {
  name: string
  swatch: string
  x: number
  y: number
}

interface LineBundle {
  dots: readonly DrawnDot[]
  line: DrawnLine
}

interface DrawnBar {
  height: number
  name: string
  swatch: string
  width: number
  x: number
  y: number
}

interface LineSeriesPlace {
  peak: number
  series: ChartSeries
  seriesIndex: number
  slotCount: number
}

interface BarPlace {
  peak: number
  series: ChartSeries
  seriesCount: number
  seriesIndex: number
  slotCount: number
}

interface VerticalMarks {
  gridOffsets: readonly number[]
  labels: readonly string[]
  peak: number
  ticks: readonly PlacedTick[]
}

interface ChartFrameProps {
  children: ReactNode
  series: readonly ChartSeries[]
  style?: StyleProp<ViewStyle>
}

interface ChartSeriesPlotProps {
  series: readonly ChartSeries[]
}

interface VerticalAxisProps {
  children: ReactNode
  gridOffsets: readonly number[]
  labels: readonly string[]
  ticks: readonly PlacedTick[]
}

interface ChartLineProps {
  series: readonly ChartSeries[]
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ChartBarsProps {
  series: readonly ChartSeries[]
  axis?: ChartBarsAxis
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function TooltipWords({ copy, wordLook }: TooltipWordsProps) {
  const isCopyMissing = copy == null

  if (isCopyMissing) {
    return null
  }

  return <Text style={wordLook}>{copy}</Text>
}

function ChartLegendName({
  name,
  swatch = theme.primary,
}: ChartLegendNameProps) {
  const markLook = { backgroundColor: swatch }

  return (
    <View style={looks.nameGroup}>
      <View style={[looks.mark, markLook]} />
      <Text style={looks.name}>{name}</Text>
    </View>
  )
}

function showLegendName(name: string) {
  return <ChartLegendName key={name} name={name} />
}

export function ChartContainer({
  config,
  children,
  style,
  entrance = 'rise',
}: ChartContainerProps) {
  const seriesLabels = joinSeriesLabels(config)
  const columnStyle = [looks.column, style]

  return (
    <Entrance preset={entrance} style={columnStyle}>
      <sharedChart.Provider value={config}>
        <View accessibilityLabel={seriesLabels} style={columnStyle}>
          {children}
        </View>
      </sharedChart.Provider>
    </Entrance>
  )
}

export function ChartTooltipContent({
  label,
  value,
  indicator = 'dot',
  style,
}: ChartTooltipContentProps) {
  const isTooltipEmpty = isBothMissing(label, value)

  if (isTooltipEmpty) {
    return null
  }

  const indicatorLook = pickIndicatorLook(indicator)

  return (
    <View style={[looks.tooltip, style]}>
      <View style={indicatorLook} />
      <TooltipWords copy={label} wordLook={looks.label} />
      <TooltipWords copy={value} wordLook={looks.amount} />
    </View>
  )
}

export function ChartLegendContent({ names, style }: ChartLegendContentProps) {
  const isThereNoName = names.length == 0

  if (isThereNoName) {
    return null
  }

  return <View style={[looks.legend, style]}>{names.map(showLegendName)}</View>
}

function showNamedSwatch(namedSwatch: NamedSwatch) {
  return (
    <ChartLegendName
      key={namedSwatch.name}
      name={namedSwatch.name}
      swatch={namedSwatch.swatch}
    />
  )
}

function showVerticalTick(tick: PlacedTick) {
  const place = { top: tick.offset }

  return (
    <Text key={tick.name} style={[looks.tick, place]}>
      {tick.label}
    </Text>
  )
}

function showSpreadTick(tick: NamedTick) {
  return (
    <Text key={tick.name} style={looks.spreadTick}>
      {tick.label}
    </Text>
  )
}

function showCategoryLabel(label: string) {
  return (
    <Text key={label} style={looks.categoryLabel}>
      {label}
    </Text>
  )
}

function showSideLabel(label: string) {
  return (
    <View key={label} style={looks.sideLabelSlot}>
      <Text style={looks.sideLabel}>{label}</Text>
    </View>
  )
}

function showHorizontalGrid(offset: number) {
  return (
    <Line
      key={offset}
      stroke={theme.border}
      strokeWidth={GRID_STROKE}
      x1={0}
      x2={PLOT_WIDTH}
      y1={offset}
      y2={offset}
    />
  )
}

function showVerticalGrid(offset: number) {
  return (
    <Line
      key={offset}
      stroke={theme.border}
      strokeWidth={GRID_STROKE}
      x1={offset}
      x2={offset}
      y1={0}
      y2={PLOT_HEIGHT}
    />
  )
}

function showSeriesLine(line: DrawnLine) {
  const isPathEmpty = line.path == ''

  if (isPathEmpty) {
    return null
  }

  return (
    <Path
      key={line.name}
      d={line.path}
      fill={theme.transparent}
      stroke={line.swatch}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={LINE_THICKNESS}
    />
  )
}

function showSeriesDot(dot: DrawnDot) {
  const markRadius = 3

  return (
    <Circle
      key={dot.name}
      cx={dot.x}
      cy={dot.y}
      fill={dot.swatch}
      r={markRadius}
    />
  )
}

function showBar(bar: DrawnBar) {
  const isThereNoWidth = bar.width <= 0

  if (isThereNoWidth) {
    return null
  }

  const isThereNoHeight = bar.height <= 0

  if (isThereNoHeight) {
    return null
  }

  return (
    <Rect
      key={bar.name}
      fill={bar.swatch}
      height={bar.height}
      width={bar.width}
      x={bar.x}
      y={bar.y}
    />
  )
}

function ChartFrame({ children, series, style }: ChartFrameProps) {
  const chartLabel = readChartSummary(series)
  const namedSwatches = series.map(readNamedSwatch)

  return (
    <View
      accessibilityLabel={chartLabel}
      accessible={true}
      style={[looks.chart, style]}
    >
      <ChartLegend>
        <View style={looks.legend}>{namedSwatches.map(showNamedSwatch)}</View>
      </ChartLegend>

      {children}
    </View>
  )
}

function VerticalAxis({
  children,
  gridOffsets,
  labels,
  ticks,
}: VerticalAxisProps) {
  return (
    <>
      <View style={looks.plotRow}>
        <View style={looks.tickColumn}>{ticks.map(showVerticalTick)}</View>

        <Svg height={PLOT_HEIGHT} width={PLOT_WIDTH}>
          {gridOffsets.map(showHorizontalGrid)}
          {children}
        </Svg>
      </View>

      <View style={looks.categoryRow}>{labels.map(showCategoryLabel)}</View>
    </>
  )
}

function LinePlot({ series }: ChartSeriesPlotProps) {
  const marks = readVerticalMarks(series)
  const slotCount = marks.labels.length

  function placeSeries(
    chartSeries: ChartSeries,
    seriesIndex: number,
  ): LineBundle {
    return placeLineSeries({
      peak: marks.peak,
      series: chartSeries,
      seriesIndex,
      slotCount,
    })
  }

  const bundles = series.map(placeSeries)

  function readBundleLine(bundle: LineBundle) {
    return bundle.line
  }

  function readBundleDots(bundle: LineBundle) {
    return bundle.dots
  }

  const lines = bundles.map(readBundleLine)
  const dotGroups = bundles.map(readBundleDots)
  const dots = dotGroups.flat()

  return (
    <VerticalAxis
      gridOffsets={marks.gridOffsets}
      labels={marks.labels}
      ticks={marks.ticks}
    >
      {lines.map(showSeriesLine)}
      {dots.map(showSeriesDot)}
    </VerticalAxis>
  )
}

function GroupedPlot({ series }: ChartSeriesPlotProps) {
  const marks = readVerticalMarks(series)
  const slotCount = marks.labels.length
  const seriesCount = series.length

  function placeSeries(chartSeries: ChartSeries, seriesIndex: number) {
    return placeVerticalBars({
      peak: marks.peak,
      series: chartSeries,
      seriesCount,
      seriesIndex,
      slotCount,
    })
  }

  const barGroups = series.map(placeSeries)
  const bars = barGroups.flat()

  return (
    <VerticalAxis
      gridOffsets={marks.gridOffsets}
      labels={marks.labels}
      ticks={marks.ticks}
    >
      {bars.map(showBar)}
    </VerticalAxis>
  )
}

function SidewaysPlot({ series }: ChartSeriesPlotProps) {
  const peak = readChartPeak(series)
  const labels = readChartLabels(series)
  const slotCount = labels.length

  const seriesCount = series.length
  const gridOffsets = readHorizontalGrid(peak)
  const ticks = readSpreadTicks(peak)

  function placeSeries(chartSeries: ChartSeries, seriesIndex: number) {
    return placeHorizontalBars({
      peak,
      series: chartSeries,
      seriesCount,
      seriesIndex,
      slotCount,
    })
  }

  const barGroups = series.map(placeSeries)
  const bars = barGroups.flat()

  return (
    <>
      <View style={looks.plotRow}>
        <View style={looks.sideColumn}>{labels.map(showSideLabel)}</View>

        <Svg height={PLOT_HEIGHT} width={PLOT_WIDTH}>
          {gridOffsets.map(showVerticalGrid)}
          {bars.map(showBar)}
        </Svg>
      </View>

      <View style={looks.tickRow}>{ticks.map(showSpreadTick)}</View>
    </>
  )
}

export function ChartLine({
  series,
  style,
  entrance = 'rise',
}: ChartLineProps) {
  const slotCount = readSlotCount(series)
  const isThereNoReading = slotCount == 0

  if (isThereNoReading) {
    const chartStyle = [looks.chart, style]

    return (
      <Entrance preset={entrance} style={chartStyle}>
        <View style={chartStyle} />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <ChartFrame series={series} style={style}>
        <LinePlot series={series} />
      </ChartFrame>
    </Entrance>
  )
}

export function ChartBars({
  series,
  axis = 'vertical',
  style,
  entrance = 'rise',
}: ChartBarsProps) {
  const slotCount = readSlotCount(series)
  const isThereNoReading = slotCount == 0

  if (isThereNoReading) {
    const chartStyle = [looks.chart, style]

    return (
      <Entrance preset={entrance} style={chartStyle}>
        <View style={chartStyle} />
      </Entrance>
    )
  }

  const isHorizontal = axis == 'horizontal'

  if (isHorizontal) {
    return (
      <Entrance preset={entrance}>
        <ChartFrame series={series} style={style}>
          <SidewaysPlot series={series} />
        </ChartFrame>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <ChartFrame series={series} style={style}>
        <GroupedPlot series={series} />
      </ChartFrame>
    </Entrance>
  )
}

const MARK_SIZE = 8

const LINE_THICKNESS = 2
const TOOLTIP_BORDER_WIDTH = 1
const PLOT_WIDTH = 264
const PLOT_HEIGHT = 144
const SIDE_COLUMN_WIDTH = 48
const PLOT_PAD = 8
const LABEL_LINE_HEIGHT = 16
const chartWidth = SIDE_COLUMN_WIDTH + PLOT_WIDTH

const looks = StyleSheet.create({
  column: {
    flexDirection: 'column',
    width: '100%',
    height: 200,
  },
  tooltip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.captionGap,
    padding: theme.captionGap,
    borderWidth: TOOLTIP_BORDER_WIDTH,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  mark: {
    width: MARK_SIZE,
    height: MARK_SIZE,
    backgroundColor: theme.primary,
  },
  line: {
    width: LINE_THICKNESS,
    height: MARK_SIZE,
    backgroundColor: theme.primary,
  },
  label: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  amount: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.dialogGap,
  },
  nameGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.captionGap,
  },
  name: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  chart: {
    gap: theme.captionGap,
    width: chartWidth,
  },
  plotRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tickColumn: {
    height: PLOT_HEIGHT,
    width: SIDE_COLUMN_WIDTH,
  },
  tick: {
    position: 'absolute',
    right: theme.captionGap,
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: LABEL_LINE_HEIGHT,
    textAlign: 'right',
  },
  categoryRow: {
    flexDirection: 'row',
    height: LABEL_LINE_HEIGHT,
    marginLeft: SIDE_COLUMN_WIDTH,
    width: PLOT_WIDTH,
  },
  categoryLabel: {
    color: theme.mutedForeground,
    flex: 1,
    fontSize: theme.labelSize,
    lineHeight: LABEL_LINE_HEIGHT,
    textAlign: 'center',
  },
  sideColumn: {
    height: PLOT_HEIGHT,
    paddingRight: theme.captionGap,
    width: SIDE_COLUMN_WIDTH,
  },
  sideLabelSlot: {
    flex: 1,
    justifyContent: 'center',
  },
  sideLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'right',
  },
  tickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginLeft: SIDE_COLUMN_WIDTH,
    paddingHorizontal: PLOT_PAD,
    width: PLOT_WIDTH,
  },
  spreadTick: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: LABEL_LINE_HEIGHT,
  },
})

function readSeriesLabel(series: ChartSeriesLabel) {
  return series.label
}

function joinSeriesLabels(series: ChartConfig) {
  const seriesLabels = Object.values(series).map(readSeriesLabel)

  return seriesLabels.join(', ')
}

function pickIndicatorLook(indicator: ChartIndicator): IndicatorLook {
  switch (indicator) {
    case 'dot':
      return looks.mark

    case 'line':
      return looks.line

    case 'dashed':
      return looks.line
  }
}

function isBothMissing(label: string | undefined, amount: string | undefined) {
  const isLabelPresent = label != null

  if (isLabelPresent) {
    return false
  }

  const isAmountMissing = amount == null

  return isAmountMissing
}

export function ChartTooltip({ children }: ChartTooltipProps) {
  return children
}

export function ChartLegend({ children }: ChartLegendProps) {
  return children
}

export function ChartStyle(): null {
  return null
}

function readReadingLabel(reading: ChartReading): string {
  return reading.label
}

function readReadingAmount(reading: ChartReading): number {
  return reading.amount
}

function readChartLabels(
  seriesList: readonly ChartSeries[],
): readonly string[] {
  const first = seriesList[0]
  const isFirstMissing = first == null

  if (isFirstMissing) {
    return []
  }

  return first.readings.map(readReadingLabel)
}

function readSlotCount(seriesList: readonly ChartSeries[]): number {
  const labels = readChartLabels(seriesList)

  return labels.length
}

function readSeriesPeak(series: ChartSeries): number {
  const isThereNoReading = series.readings.length == 0

  if (isThereNoReading) {
    return 0
  }

  const amounts = series.readings.map(readReadingAmount)

  return Math.max(...amounts)
}

function readChartPeak(seriesList: readonly ChartSeries[]): number {
  const isThereNoSeries = seriesList.length == 0

  if (isThereNoSeries) {
    return 1
  }

  const peaks = seriesList.map(readSeriesPeak)
  const peak = Math.max(...peaks)
  const isThereNoPeak = peak <= 0

  if (isThereNoPeak) {
    return 1
  }

  return peak
}

function readSwatch(seriesIndex: number): string {
  const seriesSwatchCount = 4
  const swatchSlot = seriesIndex % seriesSwatchCount
  const isPrimary = swatchSlot == 0

  if (isPrimary) {
    return theme.primary
  }

  const isForeground = swatchSlot == 1

  if (isForeground) {
    return theme.foreground
  }

  const isMuted = swatchSlot == 2

  if (isMuted) {
    return theme.mutedForeground
  }

  return theme.border
}

function readNamedSwatch(series: ChartSeries, index: number): NamedSwatch {
  const swatch = readSwatch(index)

  return {
    name: series.name,
    swatch,
  }
}

function readTickLabel(amount: number): string {
  const rounded = Math.round(amount)

  return String(rounded)
}

function readAmountY(amount: number, peak: number): number {
  const portion = amount / peak
  const raised = portion * innerHeight

  return PLOT_PAD + innerHeight - raised
}

function readAmountX(amount: number, peak: number): number {
  const portion = amount / peak
  const span = portion * innerWidth

  return PLOT_PAD + span
}

function readSlotCenter(
  index: number,
  slotCount: number,
  span: number,
): number {
  const slotSpan = span / slotCount
  const slotLeft = slotSpan * index
  const halfSlot = slotSpan / 2

  return slotLeft + halfSlot
}

function readVerticalTicks(peak: number): PlacedTick[] {
  const mid = peak / 2
  const peakY = readAmountY(peak, peak)
  const midY = readAmountY(mid, peak)
  const zeroY = readAmountY(0, peak)

  return [
    {
      name: 'peak',
      label: readTickLabel(peak),
      offset: peakY - tickHalf,
    },

    {
      name: 'mid',
      label: readTickLabel(mid),
      offset: midY - tickHalf,
    },

    {
      name: 'zero',
      label: readTickLabel(0),
      offset: zeroY - tickHalf,
    },
  ]
}

function readVerticalGrid(peak: number): number[] {
  const mid = peak / 2

  return [readAmountY(peak, peak), readAmountY(mid, peak), readAmountY(0, peak)]
}

function readHorizontalGrid(peak: number): number[] {
  const mid = peak / 2

  return [readAmountX(0, peak), readAmountX(mid, peak), readAmountX(peak, peak)]
}

function readSpreadTicks(peak: number): NamedTick[] {
  const mid = peak / 2

  return [
    { name: 'zero', label: readTickLabel(0) },
    { name: 'mid', label: readTickLabel(mid) },
    { name: 'peak', label: readTickLabel(peak) },
  ]
}

function readVerticalMarks(seriesList: readonly ChartSeries[]): VerticalMarks {
  const peak = readChartPeak(seriesList)
  const labels = readChartLabels(seriesList)
  const ticks = readVerticalTicks(peak)
  const gridOffsets = readVerticalGrid(peak)

  return {
    gridOffsets,
    labels,
    peak,
    ticks,
  }
}

function readMoveCommand(point: PlacedPoint): string {
  return `M ${point.x} ${point.y}`
}

function readDrawCommand(point: PlacedPoint): string {
  return `L ${point.x} ${point.y}`
}

function readLinePath(points: readonly PlacedPoint[]): string {
  const isThereNoPoint = points.length == 0

  if (isThereNoPoint) {
    return ''
  }

  const first = points[0]
  const isFirstMissing = first == null

  if (isFirstMissing) {
    return ''
  }

  const move = readMoveCommand(first)
  const rest = points.slice(1)
  const draws = rest.map(readDrawCommand)
  const commands = [move, ...draws]

  return commands.join(' ')
}

function readPlacedReadings(
  series: ChartSeries,
  slotCount: number,
): readonly ChartReading[] {
  return series.readings.slice(0, slotCount)
}

function placeLineSeries(place: LineSeriesPlace): LineBundle {
  const swatch = readSwatch(place.seriesIndex)
  const readings = readPlacedReadings(place.series, place.slotCount)

  function placeReading(reading: ChartReading, index: number): PlacedPoint {
    const x = readSlotCenter(index, place.slotCount, PLOT_WIDTH)
    const y = readAmountY(reading.amount, place.peak)

    return {
      label: reading.label,
      x,
      y,
    }
  }

  const points = readings.map(placeReading)
  const path = readLinePath(points)

  function placeDot(point: PlacedPoint, index: number): DrawnDot {
    return {
      name: `${place.seriesIndex}-${index}`,
      swatch,
      x: point.x,
      y: point.y,
    }
  }

  const dots = points.map(placeDot)

  return {
    dots,
    line: {
      name: `${place.seriesIndex}-${place.series.name}`,
      path,
      swatch,
    },
  }
}

function readBarSpan(slotSpan: number, seriesCount: number): number {
  const minimumBarSpan = 2
  const gapCount = seriesCount - 1
  const gaps = theme.captionGap * gapCount

  const inset = theme.captionGap + theme.captionGap
  const room = slotSpan - inset
  const span = (room - gaps) / seriesCount
  const isTooThin = span < minimumBarSpan

  if (isTooThin) {
    return minimumBarSpan
  }

  return span
}

function placeVerticalBars(place: BarPlace): DrawnBar[] {
  const swatch = readSwatch(place.seriesIndex)
  const slotSpan = PLOT_WIDTH / place.slotCount
  const barWidth = readBarSpan(slotSpan, place.seriesCount)
  const gapCount = place.seriesCount - 1
  const groupWidth = barWidth * place.seriesCount + theme.captionGap * gapCount

  const readings = readPlacedReadings(place.series, place.slotCount)

  function placeReading(reading: ChartReading, index: number): DrawnBar {
    const slotLeft = slotSpan * index
    const groupLeft = slotLeft + (slotSpan - groupWidth) / 2
    const x = groupLeft + place.seriesIndex * (barWidth + theme.captionGap)

    const y = readAmountY(reading.amount, place.peak)
    const baseline = readAmountY(0, place.peak)
    const height = baseline - y

    return {
      height,
      name: `${place.seriesIndex}-${index}`,
      swatch,
      width: barWidth,
      x,
      y,
    }
  }

  return readings.map(placeReading)
}

function placeHorizontalBars(place: BarPlace): DrawnBar[] {
  const swatch = readSwatch(place.seriesIndex)
  const slotSpan = PLOT_HEIGHT / place.slotCount
  const barHeight = readBarSpan(slotSpan, place.seriesCount)
  const gapCount = place.seriesCount - 1
  const groupHeight =
    barHeight * place.seriesCount + theme.captionGap * gapCount

  const readings = readPlacedReadings(place.series, place.slotCount)

  function placeReading(reading: ChartReading, index: number): DrawnBar {
    const slotTop = slotSpan * index
    const groupTop = slotTop + (slotSpan - groupHeight) / 2
    const y = groupTop + place.seriesIndex * (barHeight + theme.captionGap)

    const x = readAmountX(0, place.peak)
    const end = readAmountX(reading.amount, place.peak)
    const width = end - x

    return {
      height: barHeight,
      name: `${place.seriesIndex}-${index}`,
      swatch,
      width,
      x,
      y,
    }
  }

  return readings.map(placeReading)
}

function readReadingSummary(reading: ChartReading): string {
  return `${reading.label} ${reading.amount}`
}

function readSeriesSummary(series: ChartSeries): string {
  const summaries = series.readings.map(readReadingSummary)
  const joined = summaries.join(', ')

  return `${series.name}: ${joined}`
}

function readChartSummary(seriesList: readonly ChartSeries[]): string {
  const summaries = seriesList.map(readSeriesSummary)

  return summaries.join('. ')
}
const GRID_STROKE = 1

const innerHeight = PLOT_HEIGHT - PLOT_PAD - PLOT_PAD
const innerWidth = PLOT_WIDTH - PLOT_PAD - PLOT_PAD
const tickHalf = LABEL_LINE_HEIGHT / 2

const sharedChart = createContext<ChartConfig | null>(null)
