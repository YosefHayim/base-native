// How the charts work. How they look is in chart.tsx.
import { type ReactNode, useContext } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from '../motion/entrance'
import { SharedChart } from './chart-config'
import { ChartFrame } from './chart-frame'
import type { FormatValue } from './chart-reading'
import {
  type ChartAxis,
  type ChartSeries,
  type ChartType,
  listLabels,
} from './chart-scale'

interface ChartSeriesLabel {
  label: string
  // Instead of the color of the design, in the drawing and in the legend.
  color?: string
}

export type ChartConfig = Record<string, ChartSeriesLabel>

export interface ChartContainerProps {
  config: ChartConfig
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface ChartProps {
  series: readonly ChartSeries[]
  type?: ChartType
  formatValue?: FormatValue
  // How the axis writes its numbers, such as €11k. Keep it short.
  formatTick?: FormatValue | undefined
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset | undefined
}

export interface ChartLineProps {
  series: readonly ChartSeries[]
  formatValue?: FormatValue
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface ChartBarsProps {
  series: readonly ChartSeries[]
  axis?: ChartAxis
  formatValue?: FormatValue
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// How the drawing itself looks.
export interface ChartDrawingLook {
  lineWidth: number
  // How strong the fill under an area is at its top, from 0 to 1.
  areaFillStrength: number
  gridLineStyle: StyleProp<ViewStyle>
}

interface ChartRootProps extends ChartProps {
  axis?: ChartAxis
  widest?: number
  boxStyle: StyleProp<ViewStyle>
  emptyStyle: StyleProp<ViewStyle>
  drawingLook: ChartDrawingLook
}

interface ChartContainerRootProps extends ChartContainerProps {
  columnStyle: StyleProp<ViewStyle>
}

export interface ChartWordsProps {
  copy: string | undefined
  wordLook: StyleProp<TextStyle>
}

export function useChartConfig() {
  return useContext(SharedChart)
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

export function ChartContainerRoot({
  config,
  children,
  style,
  entrance,
  columnStyle,
}: ChartContainerRootProps) {
  const seriesLabels = joinSeriesLabels(config)
  const entranceStyle = [columnStyle, style]

  return (
    <Entrance preset={entrance} style={entranceStyle}>
      <SharedChart value={config}>
        <View accessibilityLabel={seriesLabels} style={columnStyle}>
          {children}
        </View>
      </SharedChart>
    </Entrance>
  )
}

export function ChartRoot({
  series,
  type = 'line',
  axis = 'vertical',
  formatValue = String,
  formatTick,
  widest,
  style,
  entrance,
  boxStyle,
  emptyStyle,
  drawingLook,
}: ChartRootProps) {
  const config = useContext(SharedChart)
  const callerLook = StyleSheet.flatten(style)

  const coloredSeries = series.map(function addConfigColor(oneSeries) {
    const color = oneSeries.color ?? readConfigColor(config, oneSeries.name)

    return { ...oneSeries, color }
  })

  const hasNoReading = listLabels(series).length == 0

  return (
    <Entrance preset={entrance} style={boxStyle}>
      {hasNoReading && <View style={emptyStyle} />}

      {hasNoReading == false && (
        <ChartFrame
          axis={axis}
          drawingLook={drawingLook}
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

function readSeriesLabel(series: ChartSeriesLabel) {
  return series.label
}

function joinSeriesLabels(series: ChartConfig) {
  const seriesLabels = Object.values(series).map(readSeriesLabel)

  return seriesLabels.join(', ')
}
