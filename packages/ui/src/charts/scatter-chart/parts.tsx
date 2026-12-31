import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { type GlideChange, useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { writeKnownAmount } from './chart-amounts'
import { LevelLines, TickColumn, UprightLines } from './chart-axis'
import { mixRangeScales, type RangeScale, writeRangeTick } from './chart-range'
import type { FormatValue } from './chart-reading'
import { type PlotSize, readShare } from './chart-scale'
import { ChosenRing, ScatterMarks, ScatterTrend } from './scatter-chart-marks'
import {
  describePlotSide,
  describeScatterScales,
  findNearestMark,
  keepPlacedPoints,
  type PlacedPoint,
  placeScatterPoints,
  type ScatterGroup,
  type ScatterScales,
  sortForReading,
} from './scatter-chart-points'
import { ScatterTouchArea } from './scatter-chart-touch'
import { englishWords, type ScatterChartWords } from './scatter-chart-words'
import { useChartReader } from './use-chart-reader'

export interface ScatterChartProps {
  label: string
  groups: readonly ScatterGroup[]
  // What the numbers below and beside the plot mean, with their unit.
  acrossLabel: string
  upLabel: string
  trend?: boolean
  formatAcross?: FormatValue
  formatUp?: FormatValue
  formatSize?: FormatValue
  words?: Partial<ScatterChartWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The sizes of the drawing, which the component's file chooses.
export interface ScatterChartMeasures {
  height: number
  // Before the width is known. The plot is drawn this wide and stretched to its
  // place, so it is never empty.
  firstWidth: number
  upColumnWidth: number
  endRoom: number
}

export function useScatterWords(words: Partial<ScatterChartWords> | undefined) {
  return useWords('scatterChart', englishWords, words)
}

export function useScatterChart(
  settings: ScatterChartProps,
  measures: ScatterChartMeasures,
) {
  const {
    label,
    acrossLabel,
    upLabel,
    trend: hasTrend = false,
    formatAcross,
    formatUp,
    formatSize = String,
  } = settings
  const groups = keepPlacedPoints(settings.groups)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const [pressedName, setPressedName] = useState<string | null>(null)

  const focusedGroup = groups.find(function isPressed({ name }) {
    return name == pressedName
  })
  const focusedName = focusedGroup?.name ?? null
  const isMeasured = width > 0
  let shownWidth = width

  if (isMeasured == false) {
    shownWidth = measures.firstWidth
  }

  const plotWidth = shownWidth - measures.upColumnWidth - measures.endRoom
  const targetScales = describeScatterScales(groups)
  const scales = useGlide({
    start: targetScales,
    target: targetScales,
    mix: mixScatterScales,
  })
  const plot = { width: plotWidth, height: measures.height }
  const acrossSize = describePlotSide(scales.across, plot)
  const upSize = describePlotSide(scales.up, plot)

  const readableMarks = sortForReading(
    placeScatterPoints({
      groups,
      scales,
      plotWidth,
      plotHeight: measures.height,
    }).filter(function isReadable({ groupIndex }) {
      return focusedGroup == null || groups[groupIndex] == focusedGroup
    }),
  )

  function writeAcross(amount: number) {
    return formatAcross?.(amount) ?? String(amount)
  }

  function writeUp(amount: number) {
    return formatUp?.(amount) ?? String(amount)
  }

  // The numbers of the scale are round, so all of them get the same decimals.
  function writeAcrossTick(amount: number) {
    return formatAcross?.(amount) ?? writeRangeTick(amount, scales.across)
  }

  function writeUpTick(amount: number) {
    return formatUp?.(amount) ?? writeRangeTick(amount, scales.up)
  }

  function writeSizeOf({ size }: PlacedPoint['point']) {
    if (size == null) {
      return null
    }

    return writeKnownAmount(size, formatSize)
  }

  function writeMark(slot: number) {
    const mark = readableMarks[slot]

    if (mark == null) {
      return ''
    }

    const { point, groupIndex } = mark
    const groupName = groups[groupIndex]?.name ?? ''
    const parts = [
      point.name,
      groupName,
      `${acrossLabel} ${writeAcross(point.x)}`,
      `${upLabel} ${writeUp(point.y)}`,
      writeSizeOf(point),
    ]

    return parts
      .filter(function isWritten(part) {
        return part != null && part != ''
      })
      .join(', ')
  }

  const { slot, setSlot, readerProps } = useChartReader({
    slotCount: readableMarks.length,
    isRightToLeft,
    label,
    writeSlot: writeMark,
  })

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function touchNearest(place: { x: number; y: number }) {
    const nearestMark = findNearestMark(readableMarks, place)

    if (nearestMark == null) {
      setSlot(null)
      return
    }

    setSlot(readableMarks.indexOf(nearestMark))
  }

  function stopReading() {
    setSlot(null)
  }

  function focusGroup(name: string) {
    setSlot(null)

    if (name == focusedName) {
      setPressedName(null)
      return
    }

    setPressedName(name)
  }

  let trendGroups = groups

  if (focusedGroup != null) {
    trendGroups = [focusedGroup]
  }

  let chosenMark: PlacedPoint | null = null

  if (slot != null) {
    chosenMark = readableMarks[slot] ?? null
  }

  return {
    groups,
    acrossLabel,
    upLabel,
    hasTrend,
    isRightToLeft,
    isMeasured,
    plotWidth,
    plotHeight: measures.height,
    scales,
    acrossSize,
    upSize,
    focusedName,
    focusGroup,
    trendGroups,
    chosenMark,
    chosenGroup: groups[chosenMark?.groupIndex ?? 0],
    writeAcross,
    writeUp,
    writeAcrossTick,
    writeUpTick,
    writeSizeOf,
    readerProps,
    measureWidth,
    touchNearest,
    stopReading,
  }
}

export type ScatterChartState = ReturnType<typeof useScatterChart>

function mixScatterScales({
  from,
  to,
  share,
}: GlideChange<ScatterScales>): ScatterScales {
  return {
    across: mixRangeScales({ from: from.across, to: to.across, share }),
    up: mixRangeScales({ from: from.up, to: to.up, share }),
  }
}

// A pressed name brings its group and its own trend forward. With one group
// there is nothing to choose, so the name is only a name.
export function ScatterLegendName({
  chart,
  name,
  style,
  children,
}: {
  chart: ScatterChartState
  name: string
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  if (chart.groups.length == 1) {
    return <View style={style}>{children}</View>
  }

  return (
    <Pressable
      accessibilityLabel={name}
      aria-pressed={chart.focusedName == name}
      onPress={function focusName() {
        chart.focusGroup(name)
      }}
      role="button"
      style={style}
    >
      {children}
    </Pressable>
  )
}

export function ScatterReader({
  chart,
  style,
  children,
}: {
  chart: ScatterChartState
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <View {...chart.readerProps} onLayout={chart.measureWidth} style={style}>
      {children}
    </View>
  )
}

export function ScatterUpTicks({ chart }: { chart: ScatterChartState }) {
  return (
    <TickColumn
      scale={chart.scales.up}
      size={chart.upSize}
      writeAmount={chart.writeUpTick}
    />
  )
}

// The lines, the trend, the points and the area that takes a finger.
export function ScatterDrawing({ chart }: { chart: ScatterChartState }) {
  const plotBox = {
    plotWidth: chart.plotWidth,
    plotHeight: chart.plotHeight,
    isMirrored: chart.isRightToLeft,
  }

  return (
    <>
      <LevelLines scale={chart.scales.up} size={chart.upSize} />
      <UprightLines scale={chart.scales.across} size={chart.acrossSize} />

      {chart.hasTrend && (
        <ScatterTrend
          groups={chart.trendGroups}
          scales={chart.scales}
          {...plotBox}
        />
      )}

      <ScatterMarks
        focusedName={chart.focusedName}
        groups={chart.groups}
        scales={chart.scales}
        {...plotBox}
      />

      {chart.chosenMark != null && (
        <ChosenRing mark={chart.chosenMark} {...plotBox} />
      )}

      {chart.isMeasured && (
        <ScatterTouchArea
          isRightToLeft={chart.isRightToLeft}
          onLeave={chart.stopReading}
          onTouch={chart.touchNearest}
          plotWidth={chart.plotWidth}
        />
      )}
    </>
  )
}

export interface PlacedTick {
  amount: number
  words: string
  place: ViewStyle
}

export function listAcrossTicks(
  scale: RangeScale,
  size: PlotSize,
  writeAmount: FormatValue,
): PlacedTick[] {
  return scale.ticks.map(function placeTick({ amount, strength }) {
    const share = readShare(amount, size)
    const place: ViewStyle = {
      start: `${share * 100}%`,
      opacity: strength,
    }

    return { amount, words: writeAmount(amount), place }
  })
}

// The label of the chosen point stands above it, or below where there is no room,
// and never leaves the plot.
export function usePointLabel({
  mark,
  plotWidth,
  lift,
}: {
  mark: PlacedPoint
  plotWidth: number
  lift: number
}) {
  const [labelSize, setLabelSize] = useState({ width: 0, height: 0 })
  const { x, y, radius } = mark
  const reach = radius + lift

  function measureLabel(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setLabelSize({ width, height })
  }

  let labelTop = y - reach - labelSize.height

  if (labelTop < 0) {
    labelTop = y + reach
  }

  const lastStart = Math.max(0, plotWidth - labelSize.width)
  const labelPlace = {
    top: labelTop,
    start: Math.min(lastStart, Math.max(0, x - labelSize.width / 2)),
    opacity: Number(labelSize.width > 0),
  }

  return { labelPlace, measureLabel }
}

export function ScatterOverlay({
  style,
  children,
}: {
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <View aria-hidden={true} style={[StyleSheet.absoluteFill, style]}>
      {children}
    </View>
  )
}
