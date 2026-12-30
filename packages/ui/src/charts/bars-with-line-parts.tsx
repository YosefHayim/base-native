import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../design/touchmade'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import {
  describeBarScale,
  describeLineScale,
  describeSharedScale,
  type LineAmount,
  matchLineToBars,
  placeMissingAtZero,
  readAmounts,
} from './bars-with-line-places'
import { BarsWithLinePlot, type PlotDrawing } from './bars-with-line-plot'
import { type BarsWithLineWords, englishWords } from './bars-with-line-words'
import { MISSING_AMOUNT } from './chart-amounts'
import { countMostLetters } from './chart-details'
import type { FormatValue } from './chart-reading'
import { type ChartSeries, listLabels } from './chart-scale'
import { describeWindowView } from './chart-window'
import { ChartWindowLabels } from './chart-window-labels'
import { useChartReader } from './use-chart-reader'

// "own" is for two different units: the line gets a field of its own above the
// bars, so nothing seems to cross. "shared" is for one unit, such as sales and
// their target, and draws the line over the bars.
export type BarsWithLineScale = 'own' | 'shared'

export interface BarsWithLineProps {
  label: string
  bars: ChartSeries
  // Its numbers belong to the bars with the same label. Labels may repeat, such
  // as "T" for two days, when both lists have the same order.
  line: ChartSeries
  scale?: BarsWithLineScale
  formatBars?: FormatValue
  formatLine?: FormatValue
  words?: Partial<BarsWithLineWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function useBarsWithLineWords(
  words: Partial<BarsWithLineWords> | undefined,
) {
  return useWords('barsWithLine', englishWords, words)
}

export function useBarsWithLine(settings: BarsWithLineProps) {
  const {
    label,
    bars,
    line,
    scale = 'own',
    formatBars = String,
    formatLine = String,
  } = settings
  const words = useBarsWithLineWords(settings.words)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)

  const labels = listLabels([bars])
  const barAmounts = readAmounts(bars.readings)
  const drawnBars = placeMissingAtZero(barAmounts)
  const lineAmounts = matchLineToBars(bars.readings, line.readings)
  const slotCount = labels.length

  const { slot, setSlot, readerProps } = useChartReader({
    slotCount,
    isRightToLeft,
    label,
    writeSlot,
  })

  function writeSlot(spokenSlot: number) {
    const barAmount = barAmounts[spokenSlot] ?? null
    const lineAmount = lineAmounts[spokenSlot] ?? null
    let writtenBar = words.noNumber
    let writtenLine = words.noNumber

    if (barAmount != null) {
      writtenBar = formatBars(barAmount)
    }

    if (lineAmount != null) {
      writtenLine = formatLine(lineAmount)
    }

    return `${labels[spokenSlot]}: ${bars.name} ${writtenBar}, ${line.name} ${writtenLine}`
  }

  function writeAmount(amount: LineAmount, formatValue: FormatValue) {
    if (amount == null) {
      return MISSING_AMOUNT
    }

    return formatValue(amount)
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const shownSlot = slot ?? slotCount - 1
  const writtenBar = writeAmount(barAmounts[shownSlot] ?? null, formatBars)
  const writtenLine = writeAmount(lineAmounts[shownSlot] ?? null, formatLine)

  return {
    scale,
    barName: bars.name,
    lineName: line.name,
    barColor: bars.color ?? design.primaryInk,
    lineColor: line.color ?? design.foreground,
    drawnBars,
    lineAmounts,
    labels,
    shownLabel: labels[shownSlot],
    writtenBar,
    writtenLine,
    mostLetters: countMostLetters([writtenBar, writtenLine]),
    width,
    isRightToLeft,
    slot,
    setSlot,
    readerProps,
    measureWidth,
  }
}

export type BarsWithLineState = ReturnType<typeof useBarsWithLine>

export function BarsWithLineReader({
  chart,
  style,
  children,
}: {
  chart: BarsWithLineState
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <View {...chart.readerProps} onLayout={chart.measureWidth} style={style}>
      {children}
    </View>
  )
}

// One field with its own scale. "line" draws no bars, "bars" no line.
export function BarsWithLineField({
  chart,
  shows,
  height,
  sideColumnWidth,
}: {
  chart: BarsWithLineState
  shows: 'line' | 'bars' | 'both'
  height: number
  sideColumnWidth: number
}) {
  const { drawnBars, lineAmounts } = chart
  const drawing: PlotDrawing = {
    bars: drawnBars,
    line: lineAmounts,
    barColor: chart.barColor,
    lineColor: chart.lineColor,
  }
  let targetScale = describeSharedScale(drawnBars, lineAmounts)

  if (shows == 'line') {
    drawing.bars = []
    targetScale = describeLineScale(lineAmounts)
  }

  if (shows == 'bars') {
    drawing.line = []
    targetScale = describeBarScale(drawnBars)
  }

  return (
    <BarsWithLinePlot
      drawing={drawing}
      height={height}
      plotWidth={chart.width - sideColumnWidth}
      reading={{
        slot: chart.slot,
        slotCount: chart.labels.length,
        isRightToLeft: chart.isRightToLeft,
        onSlotChange: chart.setSlot,
      }}
      targetScale={targetScale}
    />
  )
}

export function BarsWithLineLabels({
  chart,
  sideColumnWidth,
}: {
  chart: BarsWithLineState
  sideColumnWidth: number
}) {
  const { labels } = chart
  const plotWidth = chart.width - sideColumnWidth

  if (plotWidth <= 0) {
    return null
  }

  const view = describeWindowView({
    shownWindow: { first: 0, count: labels.length },
    labels,
    plotWidth,
  })

  return <ChartWindowLabels labels={labels} plotWidth={plotWidth} view={view} />
}
