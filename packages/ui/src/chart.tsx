import { createContext, type ReactNode } from 'react'
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const MARK_SIZE = 8

const chartHeight = 200
const lineThickness = 2
const tooltipBorderWidth = 1

interface ChartSeriesLabel {
  label: string
}

export type ChartConfig = Record<string, ChartSeriesLabel>

type ChartIndicator = 'line' | 'dot' | 'dashed'

const sharedChart = createContext<ChartConfig | null>(null)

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
    backgroundColor: theme.primary,
  },
  line: {
    width: lineThickness,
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
})

type IndicatorLook = (typeof looks)['mark'] | (typeof looks)['line']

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

interface TooltipWordsProps {
  copy: string | undefined
  wordLook: StyleProp<TextStyle>
}

function TooltipWords({ copy, wordLook }: TooltipWordsProps) {
  const isCopyMissing = copy == null

  if (isCopyMissing) {
    return null
  }

  return <Text style={wordLook}>{copy}</Text>
}

interface ChartLegendNameProps {
  name: string
}

function ChartLegendName({ name }: ChartLegendNameProps) {
  return (
    <View style={looks.nameGroup}>
      <View style={looks.mark} />
      <Text style={looks.name}>{name}</Text>
    </View>
  )
}

function showLegendName(name: string) {
  return <ChartLegendName key={name} name={name} />
}

interface ChartContainerProps {
  config: ChartConfig
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function ChartContainer({
  config,
  children,
  style,
}: ChartContainerProps) {
  const seriesLabels = joinSeriesLabels(config)

  return (
    <sharedChart.Provider value={config}>
      <View accessibilityLabel={seriesLabels} style={[looks.column, style]}>
        {children}
      </View>
    </sharedChart.Provider>
  )
}

interface ChartTooltipProps {
  children: ReactNode
}

export function ChartTooltip({ children }: ChartTooltipProps) {
  return children
}

interface ChartTooltipContentProps {
  label?: string
  value?: string
  indicator?: ChartIndicator
  style?: StyleProp<ViewStyle>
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

interface ChartLegendProps {
  children: ReactNode
}

export function ChartLegend({ children }: ChartLegendProps) {
  return children
}

interface ChartLegendContentProps {
  names: readonly string[]
  style?: StyleProp<ViewStyle>
}

export function ChartLegendContent({ names, style }: ChartLegendContentProps) {
  const isThereNoName = names.length == 0

  if (isThereNoName) {
    return null
  }

  return <View style={[looks.legend, style]}>{names.map(showLegendName)}</View>
}

export function ChartStyle(): null {
  return null
}
