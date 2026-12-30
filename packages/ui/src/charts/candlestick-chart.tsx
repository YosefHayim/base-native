import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { CHANGE_MILLISECONDS, useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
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
} from './candlestick-chart-candles'
import {
  LABEL_LINE_HEIGHT,
  LevelLines,
  PLOT_PAD,
  SIDE_COLUMN_WIDTH,
  TickColumn,
} from './chart-axis'
import { mixRangeScales, writeRangeTick, writeShortAmount } from './chart-range'
import { type FormatValue, ReadingArea } from './chart-reading'
import { type PlotSize, readAmountY, readSlotCenter } from './chart-scale'
import {
  type ChartWindow,
  describeWindowView,
  mixWindowViews,
} from './chart-window'
import { ChartWindowLabels } from './chart-window-labels'
import { useChartReader } from './use-chart-reader'

export type { CandleDay } from './candlestick-chart-candles'

export interface CandlestickWords {
  open: string
  high: string
  low: string
  closingPrice: string
  volume: string
  empty: string
  // Below the chart, when several days share one candle.
  joinedDays: (dayCount: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    candlestickChart: CandlestickWords
  }
}

interface CandlestickChartProps {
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

interface CandlesProps {
  candles: readonly JoinedDays[]
  shownWindow: ChartWindow
  size: PlotSize
  volumeHeight: number
  isRightToLeft: boolean
  risingColor: string
  fallingColor: string
}

interface DayReadingProps {
  day: CandleDay
  changeShare: number
  words: CandlestickWords
  hasVolume: boolean
  // Two rows of two, when four amounts do not fit beside each other.
  isInPairs: boolean
  formatValue: FormatValue
  formatVolume: FormatValue
}

interface ReadingLineProps {
  day: CandleDay
  slot: number
  slotCount: number
  size: PlotSize
  volumeHeight: number
}

const PRICE_HEIGHT = 176
const VOLUME_HEIGHT = 36
const VOLUME_STRENGTH = 0.55

const englishWords = {
  open: 'Open',
  high: 'High',
  low: 'Low',
  closingPrice: 'Close',
  volume: 'Volume',
  empty: 'No prices yet',
  joinedDays(dayCount: number) {
    return `1 candle = ${dayCount} days`
  },
}

export function CandlestickChart({
  label,
  days,
  span,
  formatValue = String,
  formatVolume = writeShortAmount,
  risingColor,
  fallingColor,
  words,
  style,
  entrance,
}: CandlestickChartProps) {
  const styles = useStyles(createStyles)
  const shownWords = useWords('candlestickChart', englishWords, words)

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      {days.length == 0 && (
        <View accessibilityLabel={label} role="group" style={styles.empty}>
          <Text style={styles.place}>{shownWords.empty}</Text>
        </View>
      )}

      {days.length > 0 && (
        <CandlestickFrame
          days={days}
          fallingColor={fallingColor}
          formatValue={formatValue}
          formatVolume={formatVolume}
          label={label}
          risingColor={risingColor}
          span={span}
          words={shownWords}
        />
      )}
    </Entrance>
  )
}

interface CandlestickFrameProps {
  label: string
  days: readonly CandleDay[]
  span: number | undefined
  formatValue: FormatValue
  formatVolume: FormatValue
  risingColor: string | undefined
  fallingColor: string | undefined
  words: CandlestickWords
}

function CandlestickFrame({
  label,
  days,
  span,
  formatValue,
  formatVolume,
  risingColor,
  fallingColor,
  words,
}: CandlestickFrameProps) {
  const styles = useStyles(createStyles)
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
    volumeHeight = VOLUME_HEIGHT
  }

  const targetScale = describePriceScale(shownCandles)
  const scale = useGlide({
    start: targetScale,
    target: targetScale,
    mix: mixRangeScales,
  })
  const size: PlotSize = {
    width: plotWidth,
    height: PRICE_HEIGHT,
    pad: PLOT_PAD,
    peak: scale.peak,
    floor: scale.floor,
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

  const isMeasured = size.width > 0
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
  const isInPairs = hasVolume && hasRoomForRow == false

  return (
    <View {...readerProps} onLayout={measureWidth} style={styles.frame}>
      {shownDay != null && (
        <DayReading
          changeShare={readChangeShare(candles, firstCandle + shownSlot)}
          day={shownDay}
          formatValue={formatValue}
          formatVolume={formatVolume}
          hasVolume={hasVolume}
          isInPairs={isInPairs}
          words={words}
        />
      )}

      <View style={styles.plotRow}>
        <View>
          <TickColumn scale={scale} size={size} writeAmount={writeTick} />
        </View>

        <View style={[styles.plot, { height: PRICE_HEIGHT + volumeHeight }]}>
          <LevelLines scale={scale} size={size} />

          {isMeasured && (
            <CrossFade
              milliseconds={CHANGE_MILLISECONDS}
              name={`${firstDay?.label}, ${daysPerCandle}`}
            >
              <Candles
                candles={candles}
                fallingColor={fallingColor ?? design.mutedForeground}
                isRightToLeft={isRightToLeft}
                risingColor={risingColor ?? design.primaryInk}
                shownWindow={shownWindow}
                size={size}
                volumeHeight={volumeHeight}
              />
            </CrossFade>
          )}

          {isMeasured && slot != null && shownDay != null && (
            <ReadingLine
              day={shownDay}
              size={size}
              slot={slot}
              slotCount={shownWindow.count}
              volumeHeight={volumeHeight}
            />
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
        </View>
      </View>

      {isJoined && <Text style={styles.joined}>{joinedWords}</Text>}
    </View>
  )
}

// The numbers of the day under the finger, or of the latest day. They stand
// above the chart, where no finger covers them.
function DayReading({
  day,
  changeShare,
  words,
  hasVolume,
  isInPairs,
  formatValue,
  formatVolume,
}: DayReadingProps) {
  const styles = useStyles(createStyles)
  const amounts = [
    { name: words.open, written: formatValue(day.open) },
    { name: words.high, written: formatValue(day.high) },
    { name: words.low, written: formatValue(day.low) },
  ]

  if (hasVolume) {
    amounts.push({ name: words.volume, written: formatVolume(day.volume ?? 0) })
  }

  return (
    <View style={styles.reading}>
      <Text numberOfLines={1} style={[styles.place, styles.day]}>
        {day.label}
      </Text>

      <View style={styles.closeRow}>
        <Text style={styles.close}>{formatValue(day.close)}</Text>
        <Change changeShare={changeShare} />
      </View>

      <View style={styles.amounts}>
        {amounts.map(function showAmount({ name, written }) {
          return (
            <View key={name} style={[styles.amount, isInPairs && styles.half]}>
              <Text numberOfLines={1} style={styles.name}>
                {name}
              </Text>
              <Text numberOfLines={1} style={styles.written}>
                {written}
              </Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}

interface ChangeProps {
  changeShare: number
}

function Change({ changeShare }: ChangeProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  let arrow: IconName | null = null

  if (changeShare > 0) {
    arrow = 'arrow-up'
  }

  if (changeShare < 0) {
    arrow = 'arrow-down'
  }

  return (
    <View style={styles.change}>
      {arrow != null && (
        <Icon color={design.foreground} height={14} name={arrow} width={14} />
      )}
      <Text style={styles.changeWords}>{writeChange(changeShare)}</Text>
    </View>
  )
}

function Candles({
  candles,
  shownWindow,
  size,
  volumeHeight,
  isRightToLeft,
  risingColor,
  fallingColor,
}: CandlesProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const labels = candles.map(function readLabel({ firstLabel }) {
    return firstLabel
  })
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
      <View style={isRightToLeft && styles.mirrored}>
        <Svg height={size.height} width={size.width}>
          <Path d={paths.falling} fill={fallingColor} />
          <Path d={paths.rising} fill={risingColor} />
          <Path d={paths.risingHoles} fill={design.background} />
        </Svg>

        {volumeHeight > 0 && (
          <View style={styles.volume}>
            <Svg height={volumeHeight} width={size.width}>
              <Path d={paths.fallingVolume} fill={fallingColor} />
              <Path d={paths.risingVolume} fill={risingColor} />
              <Path d={paths.risingVolumeHoles} fill={design.background} />
            </Svg>
          </View>
        )}
      </View>

      <View style={styles.labels}>
        <ChartWindowLabels labels={labels} plotWidth={size.width} view={view} />
      </View>
    </View>
  )
}

function ReadingLine({
  day,
  slot,
  slotCount,
  size,
  volumeHeight,
}: ReadingLineProps) {
  const styles = useStyles(createStyles)
  const center = readSlotCenter({ slot, slotCount, room: size.width })
  const upright = {
    start: Math.floor(center),
    height: size.height + volumeHeight,
  }
  const level = { top: readAmountY(day.close, size) }

  return (
    <View aria-hidden={true} style={[StyleSheet.absoluteFill, styles.lines]}>
      <View style={[styles.upright, upright]} />
      <View style={[styles.level, level]} />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    empty: {
      minHeight: PRICE_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    frame: {
      width: '100%',
      gap: design.dialogGap,
      borderRadius: design.radiusMedium,
    },
    reading: {
      gap: 2,
    },
    day: {
      alignSelf: 'flex-start',
    },
    joined: {
      alignSelf: 'flex-start',
      marginStart: SIDE_COLUMN_WIDTH,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    place: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    closeRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      columnGap: design.actionGap,
    },
    close: {
      color: design.foreground,
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.6,
    },
    change: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    changeWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    amounts: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.dialogGap,
      rowGap: design.captionGap,
      marginTop: design.captionGap,
    },
    amount: {
      gap: 1,
      alignItems: 'flex-start',
    },
    // Two of them and their gap fill a row.
    half: {
      flexBasis: '40%',
      flexGrow: 1,
    },
    name: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
    },
    written: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    plotRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingBottom: LABEL_LINE_HEIGHT + design.captionGap,
    },
    plot: {
      flex: 1,
    },
    volume: {
      opacity: VOLUME_STRENGTH,
    },
    labels: {
      marginTop: design.captionGap,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    lines: {
      pointerEvents: 'none',
    },
    upright: {
      position: 'absolute',
      top: 0,
      width: 1,
      backgroundColor: design.mutedForeground,
    },
    level: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
