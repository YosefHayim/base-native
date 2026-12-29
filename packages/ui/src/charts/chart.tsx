import { createContext, type ReactNode, useContext } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { ChartFrame, WIDEST_CHART } from './chart-frame'
import type { FormatValue } from './chart-reading'
import {
  type ChartAxis,
  type ChartSeries,
  type ChartType,
  listLabels,
} from './chart-scale'
import { ChartSwatch } from './chart-swatch'

export type { ChartReading, ChartSeries, ChartType } from './chart-scale'

interface ChartSeriesLabel {
  label: string
  // Instead of the color of the design, in the drawing and in the legend.
  color?: string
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
  seriesIndex: number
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

interface ChartProps {
  series: readonly ChartSeries[]
  type?: ChartType
  formatValue?: FormatValue
  // How the axis writes its numbers, such as €11k. Keep it short.
  formatTick?: FormatValue | undefined
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset | undefined
}

interface ChartBoxProps
  extends Required<Omit<ChartProps, 'style' | 'formatTick' | 'entrance'>> {
  formatTick?: FormatValue | undefined
  entrance?: EntrancePreset | undefined
  axis?: ChartAxis
  widest?: number
  style: StyleProp<ViewStyle>
}

interface ChartLineProps {
  series: readonly ChartSeries[]
  formatValue?: FormatValue
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ChartBarsProps {
  series: readonly ChartSeries[]
  axis?: ChartAxis
  formatValue?: FormatValue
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

function ChartLegendName({ name, seriesIndex }: ChartLegendNameProps) {
  const looks = useLooks(describeLooks)
  const config = useContext(sharedChart)

  return (
    <View style={looks.nameGroup}>
      <ChartSwatch
        color={readConfigColor(config, name)}
        seriesIndex={seriesIndex}
      />
      <Text style={looks.name}>{name}</Text>
    </View>
  )
}

function showLegendName(name: string, seriesIndex: number) {
  return <ChartLegendName key={name} name={name} seriesIndex={seriesIndex} />
}

// A series is found by its name in the config, or by the label it has there.
export function readConfigColor(
  config: ChartConfig | null,
  name: string,
): string | undefined {
  const entries = Object.entries(config ?? {})
  const ownEntry = entries.find(function isNamed([key, { label }]) {
    return key == name || label == name
  })

  return ownEntry?.[1].color
}

export function ChartContainer({
  config,
  children,
  style,
  entrance,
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

export function Chart({
  series,
  type = 'line',
  formatValue = String,
  formatTick,
  style,
  entrance,
}: ChartProps) {
  return (
    <ChartBox
      entrance={entrance}
      formatTick={formatTick}
      formatValue={formatValue}
      series={series}
      style={style}
      type={type}
    />
  )
}

export function ChartLine({
  series,
  formatValue = String,
  style,
  entrance,
}: ChartLineProps) {
  return (
    <ChartBox
      entrance={entrance}
      formatValue={formatValue}
      series={series}
      style={style}
      type="line"
      widest={WIDEST_CHART}
    />
  )
}

export function ChartBars({
  series,
  axis = 'vertical',
  formatValue = String,
  style,
  entrance,
}: ChartBarsProps) {
  return (
    <ChartBox
      axis={axis}
      entrance={entrance}
      formatValue={formatValue}
      series={series}
      style={style}
      type="bars"
      widest={WIDEST_CHART}
    />
  )
}

function ChartBox({
  series,
  type,
  axis = 'vertical',
  formatValue,
  formatTick,
  widest,
  style,
  entrance,
}: ChartBoxProps) {
  const looks = useLooks(describeLooks)
  const config = useContext(sharedChart)
  const callerLook = StyleSheet.flatten(style)

  const coloredSeries = series.map(function addConfigColor(oneSeries) {
    const color = oneSeries.color ?? readConfigColor(config, oneSeries.name)

    return { ...oneSeries, color }
  })

  const boxSpan = readBoxSpan(callerLook, WIDEST_CHART)
  const hasNoReading = listLabels(series).length == 0

  return (
    <Entrance preset={entrance} style={[looks.chart, boxSpan, style]}>
      {hasNoReading && <View style={looks.emptyChart} />}

      {hasNoReading == false && (
        <ChartFrame
          axis={axis}
          formatTick={formatTick}
          formatValue={formatValue}
          gap={callerLook?.gap}
          key={axis}
          series={coloredSeries}
          type={type}
          widest={widest}
        />
      )}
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
const indicatorLineWidth = 2
const tooltipBorderWidth = 1

function describeLooks(design: Design) {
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
      gap: design.captionGap,
      padding: design.captionGap,
      borderWidth: tooltipBorderWidth,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    mark: {
      width: MARK_SIZE,
      height: MARK_SIZE,
      backgroundColor: design.primaryInk,
    },
    line: {
      width: indicatorLineWidth,
      height: MARK_SIZE,
      backgroundColor: design.primaryInk,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    amount: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    legend: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.dialogGap,
    },
    nameGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    chart: {
      width: '100%',
    },
    emptyChart: {
      width: '100%',
      flexGrow: 1,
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

const sharedChart = createContext<ChartConfig | null>(null)

prepareLooks(describeLooks)
