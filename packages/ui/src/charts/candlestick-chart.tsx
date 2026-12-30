import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon, type IconName } from '../icons/icon'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { writeChange } from './candlestick-chart-candles'
import {
  CandlestickCandles,
  type CandlestickChartProps,
  CandlestickPlot,
  CandlestickReader,
  CandlestickReadingLines,
  type CandlestickState,
  CandlestickTicks,
  CandlestickTouch,
  useCandlestickChart,
  useCandlestickWords,
} from './candlestick-chart-parts'
import { LABEL_LINE_HEIGHT, SIDE_COLUMN_WIDTH } from './chart-axis'

export type { CandleDay } from './candlestick-chart-candles'
export type { CandlestickWords } from './candlestick-chart-words'

const PRICE_HEIGHT = 176
const VOLUME_HEIGHT = 36
const VOLUME_STRENGTH = 0.55
const ARROW_SIZE = 14

export function CandlestickChart(settings: CandlestickChartProps) {
  const { label, days, style, entrance } = settings
  const styles = useStyles(createStyles)
  const words = useCandlestickWords(settings.words)

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      {days.length == 0 && (
        <View accessibilityLabel={label} role="group" style={styles.empty}>
          <Text style={styles.place}>{words.empty}</Text>
        </View>
      )}

      {days.length > 0 && <CandlestickFrame {...settings} />}
    </Entrance>
  )
}

function CandlestickFrame(settings: CandlestickChartProps) {
  const styles = useStyles(createStyles)
  const chart = useCandlestickChart(settings, {
    price: PRICE_HEIGHT,
    volume: VOLUME_HEIGHT,
  })

  return (
    <CandlestickReader chart={chart} style={styles.frame}>
      <DayReading chart={chart} />

      <View style={styles.plotRow}>
        <View>
          <CandlestickTicks chart={chart} />
        </View>

        <CandlestickPlot chart={chart} style={styles.plot}>
          <CandlestickCandles
            chart={chart}
            labelsStyle={styles.labels}
            mirroredStyle={styles.mirrored}
            volumeStyle={styles.volume}
          />
          <CandlestickReadingLines
            chart={chart}
            levelStyle={styles.level}
            style={styles.lines}
            uprightStyle={styles.upright}
          />
          <CandlestickTouch chart={chart} />
        </CandlestickPlot>
      </View>

      {chart.isJoined && <Text style={styles.joined}>{chart.joinedWords}</Text>}
    </CandlestickReader>
  )
}

// The numbers of the day under the finger, or of the latest day. They stand
// above the chart, where no finger covers them.
function DayReading({ chart }: { chart: CandlestickState }) {
  const styles = useStyles(createStyles)
  const { shownDay: day, words, formatValue, formatVolume } = chart

  if (day == null) {
    return null
  }

  const amounts = [
    { name: words.open, written: formatValue(day.open) },
    { name: words.high, written: formatValue(day.high) },
    { name: words.low, written: formatValue(day.low) },
  ]

  if (chart.hasVolume) {
    amounts.push({ name: words.volume, written: formatVolume(day.volume ?? 0) })
  }

  return (
    <View style={styles.reading}>
      <Text numberOfLines={1} style={[styles.place, styles.day]}>
        {day.label}
      </Text>

      <View style={styles.closeRow}>
        <Text style={styles.close}>{formatValue(day.close)}</Text>
        <Change changeShare={chart.changeShare} />
      </View>

      <View style={styles.amounts}>
        {amounts.map(function showAmount({ name, written }) {
          return (
            <View
              key={name}
              style={[styles.amount, chart.isInPairs && styles.half]}
            >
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

function Change({ changeShare }: { changeShare: number }) {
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
        <Icon
          color={design.foreground}
          height={ARROW_SIZE}
          name={arrow}
          width={ARROW_SIZE}
        />
      )}
      <Text style={styles.changeWords}>{writeChange(changeShare)}</Text>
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
