import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { WIDEST_CHART } from './chart-frame'
import {
  type ChartBarsProps,
  type ChartContainerProps,
  ChartContainerRoot,
  type ChartDrawingLook,
  type ChartLineProps,
  type ChartProps,
  ChartRoot,
  type ChartWordsProps,
  readBoxSpan,
  readConfigColor,
  useChartConfig,
} from './chart-parts'
import { ChartSwatch } from './chart-swatch'

export { type ChartConfig, readBoxSpan, readConfigColor } from './chart-parts'
export type { ChartReading, ChartSeries, ChartType } from './chart-scale'

type ChartIndicator = 'line' | 'dot' | 'dashed'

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

const CHART_HEIGHT = 200
const LINE_WIDTH = 2
const AREA_FILL_STRENGTH = 0.26
const MARK_SIZE = 8
const INDICATOR_LINE_WIDTH = 2

// Lines, areas or bars, as the type says.
export function Chart(settings: ChartProps) {
  const styles = useStyles(createStyles)
  const boxSpan = readBoxSpan(StyleSheet.flatten(settings.style), WIDEST_CHART)

  return (
    <ChartRoot
      {...settings}
      boxStyle={[styles.chart, boxSpan, settings.style]}
      drawingLook={readDrawingLook(styles.gridLine)}
      emptyStyle={styles.emptyChart}
    />
  )
}

export function ChartLine(settings: ChartLineProps) {
  const styles = useStyles(createStyles)
  const boxSpan = readBoxSpan(StyleSheet.flatten(settings.style), WIDEST_CHART)

  return (
    <ChartRoot
      {...settings}
      boxStyle={[styles.chart, boxSpan, settings.style]}
      drawingLook={readDrawingLook(styles.gridLine)}
      emptyStyle={styles.emptyChart}
      type="line"
      widest={WIDEST_CHART}
    />
  )
}

export function ChartBars(settings: ChartBarsProps) {
  const styles = useStyles(createStyles)
  const boxSpan = readBoxSpan(StyleSheet.flatten(settings.style), WIDEST_CHART)

  return (
    <ChartRoot
      {...settings}
      boxStyle={[styles.chart, boxSpan, settings.style]}
      drawingLook={readDrawingLook(styles.gridLine)}
      emptyStyle={styles.emptyChart}
      type="bars"
      widest={WIDEST_CHART}
    />
  )
}

export function ChartContainer(settings: ChartContainerProps) {
  const styles = useStyles(createStyles)

  return <ChartContainerRoot {...settings} columnStyle={styles.column} />
}

export function ChartTooltip({ children, style }: ChartTooltipProps) {
  if (style == null) {
    return children
  }

  return <View style={style}>{children}</View>
}

export function ChartTooltipContent({
  label,
  value,
  indicator = 'dot',
  style,
}: ChartTooltipContentProps) {
  const styles = useStyles(createStyles)

  if (label == null && value == null) {
    return null
  }

  return (
    <View style={[styles.tooltip, style]}>
      <View
        style={[
          indicator == 'dot' && styles.dotMark,
          indicator != 'dot' && styles.lineMark,
        ]}
      />
      <TooltipWords copy={label} wordLook={styles.label} />
      <TooltipWords copy={value} wordLook={styles.amount} />
    </View>
  )
}

function TooltipWords({ copy, wordLook }: ChartWordsProps) {
  if (copy == null) {
    return null
  }

  return <Text style={wordLook}>{copy}</Text>
}

export function ChartLegend({ children, style }: ChartLegendProps) {
  if (style == null) {
    return children
  }

  return <View style={style}>{children}</View>
}

export function ChartLegendContent({ names, style }: ChartLegendContentProps) {
  const styles = useStyles(createStyles)
  const config = useChartConfig()

  if (names.length == 0) {
    return null
  }

  return (
    <View style={[styles.legend, style]}>
      {names.map(function showName(name, seriesIndex) {
        return (
          <View key={name} style={styles.nameGroup}>
            <ChartSwatch
              color={readConfigColor(config, name)}
              seriesIndex={seriesIndex}
            />
            <Text style={styles.name}>{name}</Text>
          </View>
        )
      })}
    </View>
  )
}

export function ChartStyle(): null {
  return null
}

function readDrawingLook(gridLineStyle: ViewStyle): ChartDrawingLook {
  return {
    lineWidth: LINE_WIDTH,
    areaFillStrength: AREA_FILL_STRENGTH,
    gridLineStyle,
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    chart: {
      width: '100%',
    },
    emptyChart: {
      width: '100%',
      flexGrow: 1,
    },
    gridLine: {
      backgroundColor: design.border,
    },
    column: {
      flexDirection: 'column',
      width: '100%',
      height: CHART_HEIGHT,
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
    dotMark: {
      width: MARK_SIZE,
      height: MARK_SIZE,
      backgroundColor: design.primaryInk,
    },
    lineMark: {
      width: INDICATOR_LINE_WIDTH,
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
  })

  return styles
}

prepareStyles(createStyles)
