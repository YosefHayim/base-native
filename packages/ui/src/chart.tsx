import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

interface ChartSeriesLabel {
  label: string
}

export type ChartConfig = Record<string, ChartSeriesLabel>

type ChartIndicator = 'line' | 'dot' | 'dashed'

type IndicatorLook = Looks['mark'] | Looks['line']

interface TooltipWordsProps {
  copy: string | undefined
  wordLook: StyleProp<TextStyle>
}

interface ChartLegendNameProps {
  name: string
  swatch?: string
  isHollow?: boolean
}

interface ChartContainerProps {
  config: ChartConfig
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ChartTooltipProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ChartTooltipContentProps {
  label?: string
  value?: string
  indicator?: ChartIndicator
  style?: StyleProp<ViewStyle>
}

interface ChartLegendProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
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
  isHollow: boolean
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
  dash: string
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
  isHollow: boolean
  height: number
  name: string
  swatch: string
  width: number
  x: number
  y: number
}

interface PlotBarProps {
  bar: DrawnBar
}

interface LineSeriesPlace {
  plotWidth: number
  peak: number
  series: ChartSeries
  seriesIndex: number
  slotCount: number
}

interface BarPlace {
  plotWidth: number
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
  gap: ViewStyle['gap']
  series: readonly ChartSeries[]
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
  swatch,
  isHollow = false,
}: ChartLegendNameProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const markColor = swatch ?? theme.primaryInk
  const markLook = readLegendMarkLook(markColor, isHollow, theme)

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
  const looks = useLooks(describeLooks)
  const seriesLabels = joinSeriesLabels(config)
  const columnStyle = [looks.column, style]

  return (
    <Entrance preset={entrance} style={columnStyle}>
      <sharedChart.Provider value={config}>
        <View accessibilityLabel={seriesLabels} style={looks.column}>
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
  const looks = useLooks(describeLooks)
  const isTooltipEmpty = isBothMissing(label, value)

  if (isTooltipEmpty) {
    return null
  }

  const indicatorLook = pickIndicatorLook(indicator, looks)

  return (
    <View style={[looks.tooltip, style]}>
      <View style={indicatorLook} />
      <TooltipWords copy={label} wordLook={looks.label} />
      <TooltipWords copy={value} wordLook={looks.amount} />
    </View>
  )
}

export function ChartLegendContent({ names, style }: ChartLegendContentProps) {
  const looks = useLooks(describeLooks)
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
      isHollow={namedSwatch.isHollow}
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

function PlotBar({ bar }: PlotBarProps) {
  const theme = useTheme()
  const isThereNoWidth = bar.width <= 0

  if (isThereNoWidth) {
    return null
  }

  const isThereNoHeight = bar.height <= 0

  if (isThereNoHeight) {
    return null
  }

  if (bar.isHollow) {
    // The outline is drawn inside the bar so hollow and solid bars match.
    const halfOutline = barOutline / 2

    return (
      <Rect
        fill={theme.background}
        height={Math.max(bar.height - barOutline, 0)}
        stroke={bar.swatch}
        strokeWidth={barOutline}
        width={Math.max(bar.width - barOutline, 0)}
        x={bar.x + halfOutline}
        y={bar.y + halfOutline}
      />
    )
  }

  return (
    <Rect
      fill={bar.swatch}
      height={bar.height}
      width={bar.width}
      x={bar.x}
      y={bar.y}
    />
  )
}

function showBar(bar: DrawnBar) {
  return <PlotBar key={bar.name} bar={bar} />
}

function ChartFrame({ children, gap, series }: ChartFrameProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const [width, setWidth] = useState(widestChart)
  const chartLabel = readChartSummary(series)
  const frameGap = gap ?? theme.captionGap

  const namedSwatches = series.map(
    function readNamedSwatch(chartSeries, seriesIndex): NamedSwatch {
      return {
        name: chartSeries.name,
        swatch: readSwatch(seriesIndex, theme),
        isHollow: isHollowSeries(seriesIndex),
      }
    },
  )

  function measureWidth(event: LayoutChangeEvent) {
    const roomWidth = event.nativeEvent.layout.width

    if (roomWidth > sideColumnWidth) {
      setWidth(Math.min(roomWidth, widestChart))
    }
  }

  return (
    <View
      accessibilityLabel={chartLabel}
      accessible={true}
      onLayout={measureWidth}
      style={[looks.drawing, { gap: frameGap }]}
    >
      <ChartLegend>
        <View style={[looks.legend, looks.plotLegend]}>
          {namedSwatches.map(showNamedSwatch)}
        </View>
      </ChartLegend>

      <sharedPlotWidth.Provider value={width - sideColumnWidth}>
        {children}
      </sharedPlotWidth.Provider>
    </View>
  )
}

function VerticalAxis({
  children,
  gridOffsets,
  labels,
  ticks,
}: VerticalAxisProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const plotWidth = useContext(sharedPlotWidth)
  const plotSpan = { width: plotWidth }
  const slotWidth = plotWidth / labels.length
  const isCrowded = slotWidth < narrowestCategory
  const doubleSlot = { width: slotWidth + slotWidth }

  // A narrow plot names every second category, each across two slots.
  function showCategoryLabel(label: string, labelIndex: number) {
    if (!isCrowded) {
      return (
        <Text key={label} style={looks.categoryLabel}>
          {label}
        </Text>
      )
    }

    const isNamed = labelIndex % 2 == 0

    return (
      <View key={label} style={looks.crowdedSlot}>
        {isNamed && (
          <Text style={[looks.crowdedLabel, doubleSlot]}>{label}</Text>
        )}
      </View>
    )
  }

  function showHorizontalGrid(offset: number) {
    return (
      <Line
        key={offset}
        stroke={theme.border}
        strokeWidth={gridStroke}
        x1={0}
        x2={plotWidth}
        y1={offset}
        y2={offset}
      />
    )
  }

  return (
    <>
      <View style={looks.plotRow}>
        <View style={looks.tickColumn}>
          {ticks.map(function showVerticalTick(tick) {
            return (
              <Text key={tick.name} style={[looks.tick, { top: tick.offset }]}>
                {tick.label}
              </Text>
            )
          })}
        </View>

        <Svg height={plotHeight} width={plotWidth}>
          {gridOffsets.map(showHorizontalGrid)}
          {children}
        </Svg>
      </View>

      <View style={[looks.categoryRow, plotSpan]}>
        {labels.map(showCategoryLabel)}
      </View>
    </>
  )
}

function LinePlot({ series }: ChartSeriesPlotProps) {
  const theme = useTheme()
  const plotWidth = useContext(sharedPlotWidth)
  const marks = readVerticalMarks(series)
  const slotCount = marks.labels.length

  function placeSeries(
    chartSeries: ChartSeries,
    seriesIndex: number,
  ): LineBundle {
    return placeLineSeries(
      {
        plotWidth,
        peak: marks.peak,
        series: chartSeries,
        seriesIndex,
        slotCount,
      },
      theme,
    )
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
      {lines.map(function showSeriesLine(line) {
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
            strokeDasharray={line.dash}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={lineThickness}
          />
        )
      })}
      {dots.map(showSeriesDot)}
    </VerticalAxis>
  )
}

function GroupedPlot({ series }: ChartSeriesPlotProps) {
  const theme = useTheme()
  const plotWidth = useContext(sharedPlotWidth)
  const marks = readVerticalMarks(series)
  const slotCount = marks.labels.length
  const seriesCount = series.length

  function placeSeries(chartSeries: ChartSeries, seriesIndex: number) {
    return placeVerticalBars(
      {
        plotWidth,
        peak: marks.peak,
        series: chartSeries,
        seriesCount,
        seriesIndex,
        slotCount,
      },
      theme,
    )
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
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const plotWidth = useContext(sharedPlotWidth)
  const plotSpan = { width: plotWidth }
  const peak = readChartPeak(series)
  const labels = readChartLabels(series)
  const slotCount = labels.length

  const seriesCount = series.length
  const gridOffsets = readHorizontalGrid(peak, plotWidth)
  const ticks = readSpreadTicks(peak)

  function placeSeries(chartSeries: ChartSeries, seriesIndex: number) {
    return placeHorizontalBars(
      {
        plotWidth,
        peak,
        series: chartSeries,
        seriesCount,
        seriesIndex,
        slotCount,
      },
      theme,
    )
  }

  const barGroups = series.map(placeSeries)
  const bars = barGroups.flat()

  return (
    <>
      <View style={looks.plotRow}>
        <View style={looks.sideColumn}>
          {labels.map(function showSideLabel(label) {
            return (
              <View key={label} style={looks.sideLabelSlot}>
                <Text style={looks.sideLabel}>{label}</Text>
              </View>
            )
          })}
        </View>

        <Svg height={plotHeight} width={plotWidth}>
          {gridOffsets.map(function showVerticalGrid(offset) {
            return (
              <Line
                key={offset}
                stroke={theme.border}
                strokeWidth={gridStroke}
                x1={offset}
                x2={offset}
                y1={0}
                y2={plotHeight}
              />
            )
          })}
          {bars.map(showBar)}
        </Svg>
      </View>

      <View style={[looks.tickRow, plotSpan]}>
        {ticks.map(function showSpreadTick(tick) {
          return (
            <Text key={tick.name} style={looks.spreadTick}>
              {tick.label}
            </Text>
          )
        })}
      </View>
    </>
  )
}

export function ChartLine({
  series,
  style,
  entrance = 'rise',
}: ChartLineProps) {
  const looks = useLooks(describeLooks)
  const slotCount = readSlotCount(series)
  const isThereNoReading = slotCount == 0
  const callerLook = StyleSheet.flatten(style)
  const boxSpan = readBoxSpan(callerLook, widestChart)
  const boxLook = [looks.chart, boxSpan, style]

  if (isThereNoReading) {
    return (
      <Entrance preset={entrance} style={boxLook}>
        <View style={looks.drawing} />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={boxLook}>
      <ChartFrame gap={callerLook?.gap} series={series}>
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
  const looks = useLooks(describeLooks)
  const slotCount = readSlotCount(series)
  const isThereNoReading = slotCount == 0

  const callerLook = StyleSheet.flatten(style)
  const boxSpan = readBoxSpan(callerLook, widestChart)
  const boxLook = [looks.chart, boxSpan, style]

  if (isThereNoReading) {
    return (
      <Entrance preset={entrance} style={boxLook}>
        <View style={looks.drawing} />
      </Entrance>
    )
  }

  const isHorizontal = axis == 'horizontal'

  if (isHorizontal) {
    return (
      <Entrance preset={entrance} style={boxLook}>
        <ChartFrame gap={callerLook?.gap} series={series}>
          <SidewaysPlot series={series} />
        </ChartFrame>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={boxLook}>
      <ChartFrame gap={callerLook?.gap} series={series}>
        <GroupedPlot series={series} />
      </ChartFrame>
    </Entrance>
  )
}

// A width from the user replaces the cap, so the frame is the box they see.
export function readBoxSpan(
  callerLook: ViewStyle | null | undefined,
  widest: number,
) {
  if (callerLook?.width != null) {
    return null
  }

  return { maxWidth: widest }
}

const MARK_SIZE = 8

const chartHeight = 200
const lineThickness = 2
const barOutline = 2
const tooltipBorderWidth = 1
const widestPlot = 264
const narrowestCategory = 46
const plotHeight = 144
const sideColumnWidth = 48
const plotPad = 8
const labelLineHeight = 16
const widestChart = sideColumnWidth + widestPlot

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    column: {
      flexDirection: 'column',
      width: '100%',
      height: chartHeight,
    },
    tooltip: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: theme.captionGap,
      padding: theme.captionGap,
      borderWidth: tooltipBorderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.background,
    },
    mark: {
      width: MARK_SIZE,
      height: MARK_SIZE,
      backgroundColor: theme.primaryInk,
    },
    line: {
      width: lineThickness,
      height: MARK_SIZE,
      backgroundColor: theme.primaryInk,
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
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.dialogGap,
    },
    plotLegend: {
      marginLeft: sideColumnWidth,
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
      width: '100%',
    },
    drawing: {
      width: '100%',
      flexGrow: 1,
    },
    plotRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    tickColumn: {
      height: plotHeight,
      width: sideColumnWidth,
    },
    tick: {
      position: 'absolute',
      right: theme.captionGap,
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: labelLineHeight,
      textAlign: 'right',
    },
    categoryRow: {
      flexDirection: 'row',
      height: labelLineHeight,
      marginLeft: sideColumnWidth,
    },
    categoryLabel: {
      color: theme.mutedForeground,
      flex: 1,
      fontSize: theme.labelSize,
      lineHeight: labelLineHeight,
      textAlign: 'center',
    },
    crowdedSlot: {
      alignItems: 'center',
      flex: 1,
    },
    crowdedLabel: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: labelLineHeight,
      textAlign: 'center',
    },
    sideColumn: {
      height: plotHeight,
      paddingRight: theme.captionGap,
      width: sideColumnWidth,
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
      marginLeft: sideColumnWidth,
      paddingHorizontal: plotPad,
    },
    spreadTick: {
      fontVariant: ['tabular-nums'],
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: labelLineHeight,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function readSeriesLabel(series: ChartSeriesLabel) {
  return series.label
}

function joinSeriesLabels(series: ChartConfig) {
  const seriesLabels = Object.values(series).map(readSeriesLabel)

  return seriesLabels.join(', ')
}

function pickIndicatorLook(
  indicator: ChartIndicator,
  looks: Looks,
): IndicatorLook {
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

export function ChartTooltip({ children, style }: ChartTooltipProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return children
  }

  return <View style={style}>{children}</View>
}

export function ChartLegend({ children, style }: ChartLegendProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return children
  }

  return <View style={style}>{children}</View>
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

function readSwatch(seriesIndex: number, theme: Theme): string {
  const seriesSwatchCount = 4
  const swatchSlot = seriesIndex % seriesSwatchCount
  const isPrimary = swatchSlot == 0

  if (isPrimary) {
    return theme.primaryInk
  }

  const isForeground = swatchSlot == 1

  if (isForeground) {
    return theme.mutedForeground
  }

  const isMuted = swatchSlot == 2

  if (isMuted) {
    return theme.foreground
  }

  return theme.ring
}

// Every second series is outlined, so two series never differ by colour alone.
function isHollowSeries(seriesIndex: number): boolean {
  return seriesIndex % 2 == 1
}

// A dash pattern of "0" draws a solid line.
function readLineDash(seriesIndex: number): string {
  const lineDashes = ['0', '6 4', '2 4', '10 4']
  const dash = lineDashes[seriesIndex % lineDashes.length]

  if (dash == null) {
    return '0'
  }

  return dash
}

function readLegendMarkLook(
  swatch: string,
  isHollow: boolean,
  theme: Theme,
): ViewStyle {
  if (isHollow) {
    return {
      backgroundColor: theme.background,
      borderColor: swatch,
      borderWidth: barOutline,
    }
  }

  return { backgroundColor: swatch }
}

function readTickLabel(amount: number): string {
  const tenths = Math.round(amount * 10)

  return String(tenths / 10)
}

function readAmountY(amount: number, peak: number): number {
  const portion = amount / peak
  const raised = portion * innerHeight

  return plotPad + innerHeight - raised
}

function readAmountX(amount: number, peak: number, plotWidth: number): number {
  const innerWidth = plotWidth - plotPad - plotPad
  const portion = amount / peak
  const span = portion * innerWidth

  return plotPad + span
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

function readHorizontalGrid(peak: number, plotWidth: number): number[] {
  const amounts = [0, peak / 2, peak]

  return amounts.map(function placeGridLine(amount) {
    return readAmountX(amount, peak, plotWidth)
  })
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

function placeLineSeries(place: LineSeriesPlace, theme: Theme): LineBundle {
  const swatch = readSwatch(place.seriesIndex, theme)
  const readings = readPlacedReadings(place.series, place.slotCount)

  function placeReading(reading: ChartReading, index: number): PlacedPoint {
    const x = readSlotCenter(index, place.slotCount, place.plotWidth)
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
      dash: readLineDash(place.seriesIndex),
    },
  }
}

function readBarSpan(
  slotSpan: number,
  seriesCount: number,
  theme: Theme,
): number {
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

function placeVerticalBars(place: BarPlace, theme: Theme): DrawnBar[] {
  const swatch = readSwatch(place.seriesIndex, theme)
  const slotSpan = place.plotWidth / place.slotCount
  const barWidth = readBarSpan(slotSpan, place.seriesCount, theme)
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
      isHollow: isHollowSeries(place.seriesIndex),
      name: `${place.seriesIndex}-${index}`,
      swatch,
      width: barWidth,
      x,
      y,
    }
  }

  return readings.map(placeReading)
}

function placeHorizontalBars(place: BarPlace, theme: Theme): DrawnBar[] {
  const swatch = readSwatch(place.seriesIndex, theme)
  const slotSpan = plotHeight / place.slotCount
  const barHeight = readBarSpan(slotSpan, place.seriesCount, theme)
  const gapCount = place.seriesCount - 1
  const groupHeight =
    barHeight * place.seriesCount + theme.captionGap * gapCount

  const readings = readPlacedReadings(place.series, place.slotCount)

  function placeReading(reading: ChartReading, index: number): DrawnBar {
    const slotTop = slotSpan * index
    const groupTop = slotTop + (slotSpan - groupHeight) / 2
    const y = groupTop + place.seriesIndex * (barHeight + theme.captionGap)

    const x = readAmountX(0, place.peak, place.plotWidth)
    const end = readAmountX(reading.amount, place.peak, place.plotWidth)
    const width = end - x

    return {
      height: barHeight,
      isHollow: isHollowSeries(place.seriesIndex),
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
const gridStroke = 1

const innerHeight = plotHeight - plotPad - plotPad
const sharedPlotWidth = createContext(widestPlot)
const tickHalf = labelLineHeight / 2

const sharedChart = createContext<ChartConfig | null>(null)

prepareLooks(describeLooks)
