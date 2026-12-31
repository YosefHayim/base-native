import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useDesign } from '../../design/touchmade'
import { CHANGE_MILLISECONDS, useGlide } from '../../hooks/use-glide'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import { CrossFade } from '../../motion/cross-fade'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { writeKnownAmount } from '../chart/amounts'
import {
  LevelLines,
  PLOT_PAD,
  SIDE_COLUMN_WIDTH,
  TickColumn,
} from '../chart/axis'
import {
  mixRangeScales,
  writeRangeTick,
  writeShortAmount,
} from '../chart/range'
import { type FormatValue, ReadingArea } from '../chart/reading'
import { type PlotSize, readAmountY, readSlotCenter } from '../chart/scale'
import { describeWindowView, mixWindowViews } from '../chart/window'
import { ChartWindowLabels } from '../chart/window-labels'
import { useChartReader } from '../use-chart-reader'
import {
  type CandleDay,
  describePriceScale,
  fitInOneRow,
  type JoinedDays,
  joinDays,
  mixCandlesMoments,
  pickDaysPerCandle,
  pickLatestWindow,
  readChangeShare,
  readVolumePeak,
  toCandle,
  writeCandlePaths,
  writeChange,
} from './candles'
import { type CandlestickWords, englishWords } from './words'

export interface CandlestickChartProps {
  label: string
  days: readonly CandleDay[]
  // How many of the latest days are shown. All of them without it.
  span?: number
  formatValue?: FormatValue
  formatVolume?: FormatValue
  risingColor?: string
  fallingColor?: string
  words?: Partial<CandlestickWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function useCandlestickWords(
  words: Partial<CandlestickWords> | undefined,
) {
  return useWords('candlestickChart', englishWords, words)
}

export function useCandlestickChart(
  settings: CandlestickChartProps,
  heights: { price: number; volume: number },
) {
  const {
    label,
    days,
    span,
    formatValue: formatPrice = String,
    formatVolume: formatSoldAmount = writeShortAmount,
    risingColor,
    fallingColor,
  } = settings
  const words = useCandlestickWords(settings.words)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)

  const plotWidth = width - SIDE_COLUMN_WIDTH
  const shownDays = pickLatestWindow(days.length, span)
  const daysPerCandle = pickDaysPerCandle(shownDays.count, plotWidth)
  const candles = joinDays(days, daysPerCandle)
  const firstCandle = Math.floor(shownDays.first / daysPerCandle)
  const shownCandles = candles.slice(firstCandle)
  const shownWindow = { first: firstCandle, count: shownCandles.length }
  const hasVolume = readVolumePeak(days) > 0
  let volumeHeight = 0

  if (hasVolume) {
    volumeHeight = heights.volume
  }

  const targetScale = describePriceScale(shownCandles)
  const scale = useGlide({
    start: targetScale,
    target: targetScale,
    mix: mixRangeScales,
  })
  const size: PlotSize = {
    width: plotWidth,
    height: heights.price,
    pad: PLOT_PAD,
    peak: scale.peak,
    floor: scale.floor,
  }

  function formatValue(price: number) {
    return writeKnownAmount(price, formatPrice)
  }

  function formatVolume(volume: number) {
    return writeKnownAmount(volume, formatSoldAmount)
  }

  function writeDay(slot: number) {
    const day = shownCandles[slot]

    if (day == null) {
      return ''
    }

    const change = writeChange(readChangeShare(candles, firstCandle + slot))
    const prices = [
      `${words.closingPrice} ${formatValue(day.close)}`,
      change,
      `${words.open} ${formatValue(day.open)}`,
      `${words.high} ${formatValue(day.high)}`,
      `${words.low} ${formatValue(day.low)}`,
    ]

    if (hasVolume) {
      prices.push(`${words.volume} ${formatVolume(day.volume ?? 0)}`)
    }

    return `${day.label}: ${prices.join(', ')}`
  }

  const joinedWords = words.joinedDays(daysPerCandle)
  const isJoined = daysPerCandle > 1
  let spokenLabel = label

  if (isJoined) {
    spokenLabel = `${label}, ${joinedWords}`
  }

  const { slot, setSlot, readerProps } = useChartReader({
    slotCount: shownWindow.count,
    isRightToLeft,
    label: spokenLabel,
    writeSlot: writeDay,
  })

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function writeTick(amount: number) {
    return writeRangeTick(amount, scale)
  }

  const shownSlot = slot ?? shownWindow.count - 1
  const shownDay = shownCandles[shownSlot]
  const [firstDay] = days

  // Asked once for all days, so nothing jumps from one day to the next.
  const highPrices = shownCandles.map(function writeHigh(day) {
    return formatValue(day.high)
  })
  const hasRoomForRow = fitInOneRow({
    longestWords: [...highPrices, words.open, words.high, words.volume],
    room: width,
    gap: design.dialogGap,
  })

  return {
    words,
    formatValue,
    formatVolume,
    isRightToLeft,
    candles,
    shownWindow,
    scale,
    size,
    volumeHeight,
    hasVolume,
    // Two rows of two, when four amounts do not fit beside each other.
    isInPairs: hasVolume && hasRoomForRow == false,
    isMeasured: plotWidth > 0,
    isJoined,
    joinedWords,
    drawingName: `${firstDay?.label}, ${daysPerCandle}`,
    shownDay,
    changeShare: readChangeShare(candles, firstCandle + shownSlot),
    risingColor: risingColor ?? design.primaryInk,
    fallingColor: fallingColor ?? design.mutedForeground,
    slot,
    setSlot,
    readerProps,
    measureWidth,
    writeTick,
  }
}

export type CandlestickState = ReturnType<typeof useCandlestickChart>

export function CandlestickReader({
  chart,
  style,
  children,
}: {
  chart: CandlestickState
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <View {...chart.readerProps} onLayout={chart.measureWidth} style={style}>
      {children}
    </View>
  )
}

export function CandlestickTicks({ chart }: { chart: CandlestickState }) {
  return (
    <TickColumn
      scale={chart.scale}
      size={chart.size}
      writeAmount={chart.writeTick}
    />
  )
}

// The level lines lie under everything that is drawn in the plot.
export function CandlestickPlot({
  chart,
  style,
  children,
}: {
  chart: CandlestickState
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const height = chart.size.height + chart.volumeHeight

  return (
    <View style={[style, { height }]}>
      <LevelLines scale={chart.scale} size={chart.size} />
      {children}
    </View>
  )
}

interface CandleLooks {
  mirroredStyle: StyleProp<ViewStyle>
  volumeStyle: StyleProp<ViewStyle>
  labelsStyle: StyleProp<ViewStyle>
}

export function CandlestickCandles({
  chart,
  ...looks
}: CandleLooks & { chart: CandlestickState }) {
  if (chart.isMeasured == false) {
    return null
  }

  return (
    <CrossFade milliseconds={CHANGE_MILLISECONDS} name={chart.drawingName}>
      <Candles chart={chart} {...looks} />
    </CrossFade>
  )
}

function Candles({
  chart,
  mirroredStyle,
  volumeStyle,
  labelsStyle,
}: CandleLooks & { chart: CandlestickState }) {
  const { candles, shownWindow, size, volumeHeight } = chart
  const { risingColor, fallingColor } = chart
  const design = useDesign()
  const labels = candles.map(readFirstLabel)
  const targetView = describeWindowView({
    shownWindow,
    labels,
    plotWidth: size.width,
  })
  const view = useGlide({
    start: targetView,
    target: targetView,
    mix: mixWindowViews,
  })

  const target = {
    candles: candles.map(toCandle),
    volumePeak: readVolumePeak(candles.slice(shownWindow.first)),
    growth: 1,
  }
  const moment = useGlide({
    start: { ...target, growth: 0 },
    target,
    mix: mixCandlesMoments,
  })
  const paths = writeCandlePaths({
    moment,
    shownWindow: view,
    size,
    volumeHeight,
  })

  return (
    <View aria-hidden={true}>
      <View style={chart.isRightToLeft && mirroredStyle}>
        <Svg height={size.height} width={size.width}>
          <Path d={paths.falling} fill={fallingColor} />
          <Path d={paths.rising} fill={risingColor} />
          <Path d={paths.risingHoles} fill={design.background} />
        </Svg>

        {volumeHeight > 0 && (
          <View style={volumeStyle}>
            <Svg height={volumeHeight} width={size.width}>
              <Path d={paths.fallingVolume} fill={fallingColor} />
              <Path d={paths.risingVolume} fill={risingColor} />
              <Path d={paths.risingVolumeHoles} fill={design.background} />
            </Svg>
          </View>
        )}
      </View>

      <View style={labelsStyle}>
        <ChartWindowLabels labels={labels} plotWidth={size.width} view={view} />
      </View>
    </View>
  )
}

function readFirstLabel({ firstLabel }: JoinedDays) {
  return firstLabel
}

// The two lines that cross at the day under the finger.
export function CandlestickReadingLines({
  chart,
  style,
  uprightStyle,
  levelStyle,
}: {
  chart: CandlestickState
  style: StyleProp<ViewStyle>
  uprightStyle: StyleProp<ViewStyle>
  levelStyle: StyleProp<ViewStyle>
}) {
  const { slot, shownDay, size } = chart

  if (chart.isMeasured == false || slot == null || shownDay == null) {
    return null
  }

  const center = readSlotCenter({
    slot,
    slotCount: chart.shownWindow.count,
    room: size.width,
  })
  const upright = {
    start: Math.floor(center),
    height: size.height + chart.volumeHeight,
  }
  const hasLevel = Number.isFinite(shownDay.close)
  const level = { top: readAmountY(shownDay.close, size) }

  return (
    <View aria-hidden={true} style={[StyleSheet.absoluteFill, style]}>
      <View style={[uprightStyle, upright]} />
      {hasLevel && <View style={[levelStyle, level]} />}
    </View>
  )
}

export function CandlestickTouch({ chart }: { chart: CandlestickState }) {
  if (chart.isMeasured == false) {
    return null
  }

  return (
    <ReadingArea
      axis="vertical"
      isRightToLeft={chart.isRightToLeft}
      onSlotChange={chart.setSlot}
      size={chart.size}
      slotCount={chart.shownWindow.count}
    />
  )
}
