import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { CHANGE_MILLISECONDS, useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  LABEL_LINE_HEIGHT,
  LevelLines,
  PLOT_HEIGHT,
  PLOT_PAD,
  SIDE_COLUMN_WIDTH,
  TickColumn,
} from './chart-axis'
import { mixRangeScales, writeRangeTick } from './chart-range'
import {
  ChartReadingMark,
  type FormatValue,
  ReadingArea,
  writeReading,
} from './chart-reading'
import {
  type ChartSeries,
  listAmounts,
  listColors,
  listLabels,
  type PlotSize,
  readAmountY,
  type SeriesAmounts,
  type SeriesColors,
} from './chart-scale'
import { SeriesBox } from './chart-series-box'
import { readSeriesColor } from './chart-series-look'
import {
  type ChartWindow,
  describeWindowView,
  mixWindowViews,
  readCenterInWindow,
} from './chart-window'
import { ChartWindowLabels } from './chart-window-labels'
import { GroupedBarsLegend } from './grouped-bars-legend'
import {
  type BarsMoment,
  describeBarsScale,
  type GroupBar,
  hasRoomForNames,
  listStackSums,
  mixBarsMoments,
  placeGroupedBars,
  readBarsRange,
} from './grouped-bars-places'
import { type BarsSpan, keepSpan, toWindow } from './grouped-bars-span'
import { GroupedBarsStrip, type StripWords } from './grouped-bars-strip'
import { useChartReader } from './use-chart-reader'

export type { ChartReading, ChartSeries } from './chart-scale'
export type { BarsSpan } from './grouped-bars-span'

export type GroupedBarsLayout = 'grouped' | 'stacked'

export interface GroupedBarsWords extends StripWords {
  empty: string
}

interface GroupedBarsProps {
  label: string
  series: readonly ChartSeries[]
  layout?: GroupedBarsLayout
  zoomable?: boolean
  span?: BarsSpan
  defaultSpan?: BarsSpan
  onSpanChange?: (span: BarsSpan) => void
  formatValue?: FormatValue
  words?: Partial<GroupedBarsWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface BarsProps {
  amounts: SeriesAmounts
  colors: SeriesColors
  labels: readonly string[]
  shownWindow: ChartWindow
  size: PlotSize
  isStacked: boolean
  isNamed: boolean
  isRightToLeft: boolean
  formatValue: FormatValue
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    groupedBars: GroupedBarsWords
  }
}

const englishWords = {
  empty: 'Nothing to show yet',
  // Only heard, with a screen reader.
  span: 'Shown part',
  spanStart: 'Start of the shown part',
  spanEnd: 'End of the shown part',
}

// Room for an amount above the highest bar.
const NAME_HEIGHT = 18
const NAME_ROOM = 120

export function GroupedBars({
  label,
  series,
  layout = 'grouped',
  zoomable = true,
  span,
  defaultSpan,
  onSpanChange,
  formatValue = String,
  words,
  style,
  entrance,
}: GroupedBarsProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const [storedSpan, setStoredSpan] = useState(defaultSpan)
  const shownWords = useWords('groupedBars', englishWords, words)
  const isStacked = layout == 'stacked'
  const labels = listLabels(series)
  const amounts = listAmounts(series)
  const slotCount = labels.length
  const shownSpan = keepSpan(span ?? storedSpan, slotCount)
  const shownWindow = toWindow(shownSpan)

  const shownSeries = series.map(function keepShown({ name, color, readings }) {
    return {
      name,
      color,
      readings: readings.slice(shownSpan.first, shownSpan.last + 1),
    }
  })

  const plotWidth = width - SIDE_COLUMN_WIDTH
  const isNamed = hasRoomForNames({
    shownWindow,
    plotWidth,
    gap: design.captionGap,
    isStacked,
    seriesCount: amounts.length,
    longestAmount: findLongest(amounts, isStacked, formatValue),
  })

  const targetScale = describeBarsScale(
    readBarsRange({ amounts, shownWindow, isStacked }),
    isNamed,
  )
  const scale = useGlide({
    start: targetScale,
    target: targetScale,
    mix: mixRangeScales,
  })
  const size: PlotSize = {
    width: plotWidth,
    height: PLOT_HEIGHT,
    pad: PLOT_PAD,
    peak: scale.peak,
    floor: scale.floor,
  }

  function writeSlot(slot: number) {
    return writeReading(shownSeries, slot, formatValue)
  }

  const { slot, setSlot, readerProps } = useChartReader({
    slotCount: shownWindow.count,
    isRightToLeft,
    label,
    writeSlot,
  })

  function changeSpan(nextSpan: BarsSpan) {
    setStoredSpan(nextSpan)

    if (onSpanChange != null) {
      onSpanChange(nextSpan)
    }
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function writeTick(amount: number) {
    return writeRangeTick(amount, scale)
  }

  if (slotCount == 0) {
    return (
      <Entrance preset={entrance} style={[looks.outside, style]}>
        <View accessibilityLabel={label} role="group" style={looks.empty}>
          <Text style={looks.emptyWords}>{shownWords.empty}</Text>
        </View>
      </Entrance>
    )
  }

  const isMeasured = size.width > 0
  const seriesNames = series.map(readName).join(', ')

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View onLayout={measureWidth} style={looks.column}>
        <View {...readerProps} style={looks.chart}>
          <GroupedBarsLegend
            formatValue={formatValue}
            series={shownSeries}
            slot={slot ?? shownWindow.count - 1}
          />

          <View style={looks.plotRow}>
            <TickColumn scale={scale} size={size} writeAmount={writeTick} />

            <View style={[looks.plot, { height: size.height }]}>
              <LevelLines scale={scale} size={size} />

              {isMeasured && (
                <CrossFade
                  milliseconds={CHANGE_MILLISECONDS}
                  name={seriesNames}
                >
                  <Bars
                    amounts={amounts}
                    colors={listColors(series)}
                    formatValue={formatValue}
                    isNamed={isNamed}
                    isRightToLeft={isRightToLeft}
                    isStacked={isStacked}
                    labels={labels}
                    shownWindow={shownWindow}
                    size={size}
                  />
                </CrossFade>
              )}

              {isMeasured && (
                <ReadingArea
                  axis="vertical"
                  isRightToLeft={isRightToLeft}
                  onSlotChange={setSlot}
                  size={size}
                  slotCount={shownWindow.count}
                />
              )}

              {isMeasured && (
                <ChartReadingMark
                  axis="vertical"
                  formatValue={formatValue}
                  hasLabel={false}
                  series={shownSeries}
                  size={size}
                  slot={slot}
                  slotCount={shownWindow.count}
                />
              )}
            </View>
          </View>
        </View>

        {zoomable && slotCount > 1 && (
          <View style={looks.strip}>
            {isMeasured && (
              <GroupedBarsStrip
                amounts={amounts}
                isRightToLeft={isRightToLeft}
                labels={labels}
                onSpanChange={changeSpan}
                span={shownSpan}
                width={size.width}
                words={shownWords}
              />
            )}
          </View>
        )}
      </View>
    </Entrance>
  )
}

function readName({ name }: ChartSeries): string {
  return name
}

function Bars({
  amounts,
  colors,
  labels,
  shownWindow,
  size,
  isStacked,
  isNamed,
  isRightToLeft,
  formatValue,
}: BarsProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const gap = design.captionGap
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
    amounts,
    stacking: Number(isStacked),
    growth: 1,
    naming: Number(isNamed),
  }
  const moment = useGlide({
    start: { ...target, growth: 0, naming: 0 },
    target,
    mix: mixBarsMoments,
  })
  const bars = placeGroupedBars({ moment, shownWindow: view, size, gap })
  const zeroLine = readAmountY(0, size)
  const hasLosses = (size.floor ?? 0) < 0

  return (
    <View aria-hidden={true}>
      <View style={isRightToLeft && looks.mirrored}>
        <Svg height={size.height} width={size.width}>
          {bars.map(function showBar(bar) {
            const { seriesIndex, slot } = bar
            const ownColor = colors[seriesIndex]

            return (
              <SeriesBox
                box={bar}
                color={readSeriesColor(seriesIndex, design, ownColor)}
                key={`${seriesIndex}-${slot}`}
                seriesIndex={seriesIndex}
              />
            )
          })}
        </Svg>
      </View>

      {hasLosses && <View style={[looks.zeroLine, { top: zeroLine }]} />}

      {moment.naming > 0 && (
        <BarNames
          amounts={moment.amounts}
          bars={bars}
          formatValue={formatValue}
          isStacked={isStacked}
          size={size}
          strength={readNameStrength(moment)}
          view={view}
        />
      )}

      <View style={looks.labels}>
        <CrossFade milliseconds={CHANGE_MILLISECONDS} name={labels[0] ?? ''}>
          <ChartWindowLabels
            labels={labels}
            plotWidth={size.width}
            view={view}
          />
        </CrossFade>
      </View>
    </View>
  )
}

// The numbers come when the bars have nearly arrived.
function readNameStrength({ naming, growth }: BarsMoment): number {
  return Math.max(0, Math.min(naming, growth) * 2 - 1)
}

interface BarNamesProps {
  amounts: SeriesAmounts
  bars: readonly GroupBar[]
  view: ChartWindow
  size: PlotSize
  isStacked: boolean
  strength: number
  formatValue: FormatValue
}

interface BarName {
  name: string
  written: string
  center: number
  top: number
}

// Close enough, every bar says its own amount.
function BarNames({
  amounts,
  bars,
  view,
  size,
  isStacked,
  strength,
  formatValue,
}: BarNamesProps) {
  const looks = useLooks(describeLooks)
  let names = bars.map(function nameBar(bar): BarName {
    const amount = amounts[bar.seriesIndex]?.[bar.slot] ?? 0

    return {
      name: `${bar.seriesIndex}-${bar.slot}`,
      written: formatValue(roundLike(amount)),
      center: bar.x + bar.width / 2,
      top: readNameTop({ amount, bar }),
    }
  })

  if (isStacked) {
    names = listStackNames({ amounts, bars, view, size, formatValue })
  }

  return names.map(function showName({ name, written, center, top }) {
    const isOutside = center < 0 || center > size.width
    const place = { top, start: center - NAME_ROOM / 2, opacity: strength }

    if (isOutside) {
      return null
    }

    return (
      <Text key={name} numberOfLines={1} style={[looks.barName, place]}>
        {written}
      </Text>
    )
  })
}

interface NamedBar {
  amount: number
  bar: GroupBar
}

function readNameTop({ amount, bar }: NamedBar): number {
  if (amount < 0) {
    return bar.y + bar.height
  }

  return bar.y - NAME_HEIGHT
}

type StackNamesRequest = Omit<BarNamesProps, 'isStacked' | 'strength'>

function listStackNames({
  amounts,
  bars,
  view,
  size,
  formatValue,
}: StackNamesRequest): BarName[] {
  const firstBars = bars.filter(function isFirst(bar) {
    return bar.seriesIndex == 0
  })

  return firstBars.flatMap(function nameStack({ slot }) {
    const center = readCenterInWindow({
      slot,
      shownWindow: view,
      plotWidth: size.width,
    })

    return listStackSums(amounts, slot).map(function nameSum({ side, amount }) {
      let top = readAmountY(amount, size)

      if (side == 'above') {
        top -= NAME_HEIGHT
      }

      return {
        name: `${side}-${slot}`,
        written: formatValue(roundLike(amount)),
        center,
        top,
      }
    })
  })
}

// While an amount moves it has many decimals that nobody can read.
function roundLike(amount: number): number {
  return Math.round(amount * 100) / 100
}

function findLongest(
  amounts: SeriesAmounts,
  isStacked: boolean,
  formatValue: FormatValue,
): string {
  let written = amounts.flat().map(formatValue)

  if (isStacked) {
    const [firstAmounts = []] = amounts

    written = firstAmounts.flatMap(function writeSums(_amount, slot) {
      return listStackSums(amounts, slot).map(function writeSum({ amount }) {
        return formatValue(roundLike(amount))
      })
    })
  }

  let longest = ''

  for (const words of written) {
    if (words.length > longest.length) {
      longest = words
    }
  }

  return longest
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
    },
    empty: {
      minHeight: PLOT_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    column: {
      width: '100%',
      gap: design.captionGap * 2,
    },
    chart: {
      gap: design.captionGap,
      borderRadius: design.radiusMedium,
    },
    plotRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingBottom: LABEL_LINE_HEIGHT + design.captionGap,
      // The label of a reading may be taller than the plot.
      zIndex: 1,
    },
    plot: {
      flex: 1,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    zeroLine: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.mutedForeground,
    },
    barName: {
      position: 'absolute',
      width: NAME_ROOM,
      color: design.foreground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      lineHeight: NAME_HEIGHT,
      textAlign: 'center',
      pointerEvents: 'none',
    },
    labels: {
      marginTop: design.captionGap,
    },
    strip: {
      height: 44,
      marginStart: SIDE_COLUMN_WIDTH,
    },
  })

  return looks
}

prepareLooks(describeLooks)
