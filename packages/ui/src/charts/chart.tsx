import { createContext, type ReactNode, useContext } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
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

type IndicatorLook = Styles['mark'] | Styles['line']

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
  if (copy == null) {
    return null
  }

  return <Text style={wordLook}>{copy}</Text>
}

function ChartLegendName({ name, seriesIndex }: ChartLegendNameProps) {
  const styles = useStyles(createStyles)
  const config = useContext(SharedChart)

  return (
    <View style={styles.nameGroup}>
      <ChartSwatch
        color={readConfigColor(config, name)}
        seriesIndex={seriesIndex}
      />
      <Text style={styles.name}>{name}</Text>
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
  const styles = useStyles(createStyles)
  const seriesLabels = joinSeriesLabels(config)
  const columnStyle = [styles.column, style]

  return (
    <Entrance preset={entrance} style={columnStyle}>
      <SharedChart value={config}>
        <View accessibilityLabel={seriesLabels} style={styles.column}>
          {children}
        </View>
      </SharedChart>
    </Entrance>
  )
}

export function ChartTooltipContent({
  label,
  value,
  indicator = 'dot',
  style,
}: ChartTooltipContentProps) {
  const styles = useStyles(createStyles)

  if (isBothMissing(label, value)) {
    return null
  }

  const indicatorLook = pickIndicatorLook(indicator, styles)

  return (
    <View style={[styles.tooltip, style]}>
      <View style={indicatorLook} />
      <TooltipWords copy={label} wordLook={styles.label} />
      <TooltipWords copy={value} wordLook={styles.amount} />
    </View>
  )
}

export function ChartLegendContent({ names, style }: ChartLegendContentProps) {
  const styles = useStyles(createStyles)

  if (names.length == 0) {
    return null
  }

  return <View style={[styles.legend, style]}>{names.map(showLegendName)}</View>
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
  const styles = useStyles(createStyles)
  const config = useContext(SharedChart)
  const callerLook = StyleSheet.flatten(style)

  const coloredSeries = series.map(function addConfigColor(oneSeries) {
    const color = oneSeries.color ?? readConfigColor(config, oneSeries.name)

    return { ...oneSeries, color }
  })

  const boxSpan = readBoxSpan(callerLook, WIDEST_CHART)
  const hasNoReading = listLabels(series).length == 0

  return (
    <Entrance preset={entrance} style={[styles.chart, boxSpan, style]}>
      {hasNoReading && <View style={styles.emptyChart} />}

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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      borderWidth: 1,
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function readSeriesLabel(series: ChartSeriesLabel) {
  return series.label
}

function joinSeriesLabels(series: ChartConfig) {
  const seriesLabels = Object.values(series).map(readSeriesLabel)

  return seriesLabels.join(', ')
}

function pickIndicatorLook(
  indicator: ChartIndicator,
  styles: Styles,
): IndicatorLook {
  switch (indicator) {
    case 'dot':
      return styles.mark

    case 'line':
      return styles.line

    case 'dashed':
      return styles.line
  }
}

function isBothMissing(label: string | undefined, amount: string | undefined) {
  if (label != null) {
    return false
  }

  return amount == null
}

export function ChartTooltip({ children, style }: ChartTooltipProps) {
  if (style == null) {
    return children
  }

  return <View style={style}>{children}</View>
}

export function ChartLegend({ children, style }: ChartLegendProps) {
  if (style == null) {
    return children
  }

  return <View style={style}>{children}</View>
}

export function ChartStyle(): null {
  return null
}

const SharedChart = createContext<ChartConfig | null>(null)

prepareStyles(createStyles)
