import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { G, Line } from 'react-native-svg'

import { useDesign } from '../design/touchmade'
import { useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { MISSING_AMOUNT } from './chart-amounts'
import { countMostLetters } from './chart-details'
import { type FormatValue, ReadingArea } from './chart-reading'
import { type PlotSize, readAmountX } from './chart-scale'
import { SeriesBox } from './chart-series-box'
import { useChartReader } from './use-chart-reader'
import {
  describeWaterfallMoment,
  listWaterfallRows,
  mixWaterfallMoments,
  placeWaterfallBar,
  readChangeSinceStart,
  type WaterfallRow,
  type WaterfallRowKind,
  type WaterfallStart,
  type WaterfallStep,
  writeSignedAmount,
} from './waterfall-chart-steps'
import { englishWords, type WaterfallWords } from './waterfall-chart-words'

export interface WaterfallChartProps {
  label: string
  // The balance before the first step. Zero without it.
  start?: WaterfallStart
  steps: readonly WaterfallStep[]
  formatValue?: FormatValue
  risingColor?: string
  fallingColor?: string
  words?: Partial<WaterfallWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function useWaterfallWords(words: Partial<WaterfallWords> | undefined) {
  return useWords('waterfallChart', englishWords, words)
}

export function useWaterfallChart(settings: WaterfallChartProps) {
  const {
    label,
    start,
    steps,
    formatValue = String,
    risingColor,
    fallingColor,
  } = settings
  const words = useWaterfallWords(settings.words)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const rows = listWaterfallRows({ start, steps, endName: words.end })
  const rowCount = rows.length
  const mostLetters = countMostLetters(rows.map(writeRowAmount))

  const { slot, setSlot, readerProps } = useChartReader({
    slotCount: rowCount,
    isRightToLeft,
    label,
    writeSlot: writeRow,
  })

  function writeRowAmount(row: WaterfallRow) {
    if (row.isKnown == false) {
      return MISSING_AMOUNT
    }

    if (row.change == null) {
      return formatValue(row.to)
    }

    return writeSignedAmount(row.change, formatValue)
  }

  function writeRow(spokenSlot: number) {
    const row = rows[spokenSlot]

    if (row == null) {
      return ''
    }

    const rowWords = `${row.name}: ${writeRowAmount(row)}`

    // A total already is the balance.
    if (row.change == null) {
      return rowWords
    }

    return `${rowWords}, ${words.balance} ${formatValue(row.to)}`
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const shownSlot = slot ?? rowCount - 1
  const shownRow = rows[shownSlot]
  let balance = formatValue(shownRow?.to ?? 0)
  let figure = {
    name: words.sinceStart,
    written: writeSignedAmount(
      readChangeSinceStart(rows, shownSlot, start),
      formatValue,
    ),
  }

  if (shownRow?.change != null) {
    figure = {
      name: words.change,
      written: writeSignedAmount(shownRow.change, formatValue),
    }
  }

  // The balance at the start came without a number.
  if (shownRow?.kind == 'total' && shownRow.isKnown == false) {
    balance = MISSING_AMOUNT
  }

  return {
    rows,
    risingColor,
    fallingColor,
    isRightToLeft,
    width,
    mostLetters,
    slot,
    setSlot,
    readerProps,
    measureWidth,
    writeRowAmount,
    figure,
    balance,
    place: shownRow?.name ?? '',
  }
}

export type WaterfallState = ReturnType<typeof useWaterfallChart>

export function WaterfallReader({
  chart,
  style,
  children,
}: {
  chart: WaterfallState
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <View {...chart.readerProps} style={style}>
      {children}
    </View>
  )
}

// Lies over all rows and tells which one a finger or a mouse is on.
export function WaterfallTouch({
  chart,
  rowHeight,
}: {
  chart: WaterfallState
  rowHeight: number
}) {
  // The rows stand below each other, so only the height of the area is asked.
  const areaSize: PlotSize = {
    width: 0,
    height: chart.rows.length * rowHeight,
    pad: 0,
    peak: 1,
  }

  return (
    <ReadingArea
      axis="horizontal"
      isRightToLeft={chart.isRightToLeft}
      onSlotChange={chart.setSlot}
      size={areaSize}
      slotCount={chart.rows.length}
    />
  )
}

export function WaterfallBars({
  chart,
  style,
  mirroredStyle,
  barHeight,
  rowHeight,
  formOfKind,
}: {
  chart: WaterfallState
  style: StyleProp<ViewStyle>
  mirroredStyle: StyleProp<ViewStyle>
  rowHeight: number
  barHeight: number
  formOfKind: Record<WaterfallRowKind, number>
}) {
  const [barsWidth, setBarsWidth] = useState(0)

  function measureBars(event: LayoutChangeEvent) {
    setBarsWidth(event.nativeEvent.layout.width)
  }

  return (
    <View aria-hidden={true} onLayout={measureBars} style={style}>
      {barsWidth > 0 && (
        <View style={chart.isRightToLeft && mirroredStyle}>
          <Bars
            barHeight={barHeight}
            chart={chart}
            formOfKind={formOfKind}
            rowHeight={rowHeight}
            width={barsWidth}
          />
        </View>
      )}
    </View>
  )
}

function Bars({
  chart,
  width,
  rowHeight,
  barHeight,
  formOfKind,
}: {
  chart: WaterfallState
  width: number
  rowHeight: number
  barHeight: number
  formOfKind: Record<WaterfallRowKind, number>
}) {
  const { rows, risingColor, fallingColor } = chart
  const design = useDesign()
  const target = describeWaterfallMoment(rows)
  const moment = useGlide({
    start: { ...target, reach: 0 },
    target,
    mix: mixWaterfallMoments,
  })
  const height = rows.length * rowHeight
  const size: PlotSize = {
    width,
    height,
    pad: 1,
    peak: moment.peak,
    floor: moment.floor,
  }
  const zeroLine = readAmountX(0, size)
  const colorOfKind: Record<WaterfallRowKind, string> = {
    total: design.primaryInk,
    rise: risingColor ?? design.primaryInk,
    fall: fallingColor ?? design.primaryInk,
    unchanged: design.mutedForeground,
  }

  return (
    <Svg height={height} width={width}>
      <Line
        stroke={design.border}
        strokeWidth={1}
        x1={zeroLine}
        x2={zeroLine}
        y1={0}
        y2={height}
      />

      {rows.map(function showBar(row, index) {
        const barName = `bar-${index}`
        const box = placeWaterfallBar(moment, size, {
          row: index,
          rowCount: rows.length,
          rowHeight,
          barHeight,
        })
        const balancePlace = readAmountX(moment.to[index] ?? 0, size)

        return (
          <G key={barName}>
            {index != rows.length - 1 && (
              <Line
                opacity={moment.reach}
                stroke={design.mutedForeground}
                strokeWidth={1}
                x1={balancePlace}
                x2={balancePlace}
                y1={box.y + barHeight}
                y2={box.y + rowHeight}
              />
            )}

            {row.isKnown && (
              <SeriesBox
                box={box}
                color={colorOfKind[row.kind]}
                seriesIndex={formOfKind[row.kind]}
              />
            )}
          </G>
        )
      })}
    </Svg>
  )
}
