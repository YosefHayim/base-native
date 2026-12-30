import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg from 'react-native-svg'

import { useDesign } from '../design/touchmade'
import { CHANGE_MILLISECONDS, useGlide } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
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

export type GroupedBarsLayout = 'grouped' | 'stacked'

export interface GroupedBarsWords extends StripWords {
  empty: string
}

export interface GroupedBarsProps {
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

// What every piece of one chart shares.
function useGroupedBarsState({
  label,
  series,
  layout = 'grouped',
  zoomable = true,
  span,
  defaultSpan,
  onSpanChange,
  formatValue = String,
  words,
}: GroupedBarsProps) {
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const [currentSpan, changeSpan] = useOwnValue(span, defaultSpan, onSpanChange)
  const shownWords = useWords('groupedBars', englishWords, words)
  const isStacked = layout == 'stacked'
  const labels = listLabels(series)
  const amounts = listAmounts(series)
  const slotCount = labels.length
  const shownSpan = keepSpan(currentSpan, slotCount)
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

  return {
    label,
    series,
    zoomable,
    formatValue,
    isRightToLeft,
    isStacked,
    isNamed,
    labels,
    amounts,
    slotCount,
    shownSpan,
    changeSpan,
    shownWindow,
    shownSeries,
    shownWords,
    scale,
    size,
    isMeasured: size.width > 0,
    slot,
    setSlot,
    readerProps,
    setWidth,
  }
}

type GroupedBarsState = ReturnType<typeof useGroupedBarsState>

const GroupedBarsContext = createContext<GroupedBarsState | null>(null)

function useGroupedBars(): GroupedBarsState {
  const chart = useContext(GroupedBarsContext)

  if (chart == null) {
    throw new Error('A piece of the grouped bars stands outside its chart.')
  }

  return chart
}

interface GroupedBarsRootProps extends GroupedBarsProps {
  columnStyle: StyleProp<ViewStyle>
  renderEmpty: (words: string) => ReactNode
  children: ReactNode
}

export function GroupedBarsRoot(props: GroupedBarsRootProps) {
  const { style, entrance, columnStyle, renderEmpty, children } = props
  const chart = useGroupedBarsState(props)

  function measureWidth(event: LayoutChangeEvent) {
    chart.setWidth(event.nativeEvent.layout.width)
  }

  if (chart.slotCount == 0) {
    return (
      <Entrance preset={entrance} style={style}>
        {renderEmpty(chart.shownWords.empty)}
      </Entrance>
    )
  }

  return (
    <GroupedBarsContext value={chart}>
      <Entrance preset={entrance} style={style}>
        <View onLayout={measureWidth} style={columnStyle}>
          {children}
        </View>
      </Entrance>
    </GroupedBarsContext>
  )
}

// A screen reader and the arrow keys read the chart through this area.
export function GroupedBarsReader({
  style,
  children,
}: {
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const { readerProps } = useGroupedBars()

  return (
    <View {...readerProps} style={style}>
      {children}
    </View>
  )
}

export function GroupedBarsReadLegend() {
  const { formatValue, shownSeries, shownWindow, slot } = useGroupedBars()

  return (
    <GroupedBarsLegend
      formatValue={formatValue}
      series={shownSeries}
      slot={slot ?? shownWindow.count - 1}
    />
  )
}

export function GroupedBarsTicks() {
  const { scale, size } = useGroupedBars()

  function writeTick(amount: number) {
    return writeRangeTick(amount, scale)
  }

  return <TickColumn scale={scale} size={size} writeAmount={writeTick} />
}

// The level lines lie under everything that is drawn in the plot.
export function GroupedBarsPlot({
  style,
  children,
}: {
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const { scale, size } = useGroupedBars()

  return (
    <View style={[style, { height: size.height }]}>
      <LevelLines scale={scale} size={size} />
      {children}
    </View>
  )
}

interface BarsLooks {
  mirroredStyle: StyleProp<ViewStyle>
  zeroLineStyle: StyleProp<ViewStyle>
  nameStyle: StyleProp<TextStyle>
  labelsStyle: StyleProp<ViewStyle>
  nameHeight: number
  nameRoom: number
}

export function GroupedBarsDrawing(looks: BarsLooks) {
  const { isMeasured, series } = useGroupedBars()

  if (isMeasured == false) {
    return null
  }

  const seriesNames = series.map(readName).join(', ')

  return (
    <CrossFade milliseconds={CHANGE_MILLISECONDS} name={seriesNames}>
      <Bars {...looks} />
    </CrossFade>
  )
}

// Where a finger, a mouse or the keys are reading.
export function GroupedBarsTouch() {
  const chart = useGroupedBars()

  if (chart.isMeasured == false) {
    return null
  }

  return (
    <>
      <ReadingArea
        axis="vertical"
        isRightToLeft={chart.isRightToLeft}
        onSlotChange={chart.setSlot}
        size={chart.size}
        slotCount={chart.shownWindow.count}
      />
      <ChartReadingMark
        axis="vertical"
        formatValue={chart.formatValue}
        hasLabel={false}
        series={chart.shownSeries}
        size={chart.size}
        slot={chart.slot}
        slotCount={chart.shownWindow.count}
      />
    </>
  )
}

// The small strip below the chart that picks the shown part.
export function GroupedBarsZoom({ style }: { style: StyleProp<ViewStyle> }) {
  const chart = useGroupedBars()

  if (chart.zoomable == false || chart.slotCount <= 1) {
    return null
  }

  return (
    <View style={style}>
      {chart.isMeasured && (
        <GroupedBarsStrip
          amounts={chart.amounts}
          isRightToLeft={chart.isRightToLeft}
          labels={chart.labels}
          onSpanChange={chart.changeSpan}
          span={chart.shownSpan}
          width={chart.size.width}
          words={chart.shownWords}
        />
      )}
    </View>
  )
}

function readName({ name }: ChartSeries): string {
  return name
}

function Bars({
  mirroredStyle,
  zeroLineStyle,
  nameStyle,
  labelsStyle,
  nameHeight,
  nameRoom,
}: BarsLooks) {
  const chart = useGroupedBars()
  const { amounts, labels, shownWindow, size, isStacked, series } = chart
  const colors = listColors(series)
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
    naming: Number(chart.isNamed),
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
      <View style={chart.isRightToLeft && mirroredStyle}>
        <Svg height={size.height} width={size.width}>
          {bars.map(function showBar(bar) {
            const { seriesIndex, slot } = bar
            const passedColor = colors[seriesIndex]

            return (
              <SeriesBox
                box={bar}
                color={readSeriesColor(seriesIndex, design, passedColor)}
                key={`${seriesIndex}-${slot}`}
                seriesIndex={seriesIndex}
              />
            )
          })}
        </Svg>
      </View>

      {hasLosses && <View style={[zeroLineStyle, { top: zeroLine }]} />}

      {moment.naming > 0 && (
        <BarNames
          amounts={moment.amounts}
          bars={bars}
          nameHeight={nameHeight}
          nameRoom={nameRoom}
          nameStyle={nameStyle}
          strength={readNameStrength(moment)}
          view={view}
        />
      )}

      <View style={labelsStyle}>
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
  strength: number
  nameStyle: StyleProp<TextStyle>
  nameHeight: number
  nameRoom: number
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
  strength,
  nameStyle,
  nameHeight,
  nameRoom,
}: BarNamesProps) {
  const { size, isStacked, formatValue } = useGroupedBars()
  let names = bars.map(function nameBar(bar): BarName {
    const amount = amounts[bar.seriesIndex]?.[bar.slot] ?? 0

    return {
      name: `${bar.seriesIndex}-${bar.slot}`,
      written: formatValue(roundLike(amount)),
      center: bar.x + bar.width / 2,
      top: readNameTop({ amount, bar, nameHeight }),
    }
  })

  if (isStacked) {
    names = listStackNames({
      amounts,
      bars,
      view,
      size,
      formatValue,
      nameHeight,
    })
  }

  return names.map(function showName({ name, written, center, top }) {
    const isOutside = center < 0 || center > size.width
    const place = { top, start: center - nameRoom / 2, opacity: strength }

    if (isOutside) {
      return null
    }

    return (
      <Text key={name} numberOfLines={1} style={[nameStyle, place]}>
        {written}
      </Text>
    )
  })
}

interface NamedBar {
  amount: number
  bar: GroupBar
  nameHeight: number
}

function readNameTop({ amount, bar, nameHeight }: NamedBar): number {
  if (amount < 0) {
    return bar.y + bar.height
  }

  return bar.y - nameHeight
}

interface StackNamesRequest {
  amounts: SeriesAmounts
  bars: readonly GroupBar[]
  view: ChartWindow
  size: PlotSize
  formatValue: FormatValue
  nameHeight: number
}

function listStackNames({
  amounts,
  bars,
  view,
  size,
  formatValue,
  nameHeight,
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
        top -= nameHeight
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
