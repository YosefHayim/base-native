import { StyleSheet, View, type ViewStyle } from 'react-native'

import { Button } from '../../buttons/button/button'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { PauseIcon } from '../../icons/single/pause-glyph'
import { PlayIcon } from '../../icons/single/play-glyph'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { LABEL_LINE_HEIGHT, SIDE_COLUMN_WIDTH } from '../chart/axis'
import {
  LiveChartFirstLine,
  LiveChartLevels,
  LiveChartPlot,
  type LiveChartProps,
  LiveChartReader,
  LiveChartReadingLine,
  type LiveChartState,
  LiveChartTicks,
  LiveChartTouch,
  LiveLostNews,
  type LiveStatus,
  useLiveChart,
} from './parts'

export type { LivePoint } from './line'
export type { LiveChartWords } from './words'

const PLOT_HEIGHT = 168
// Room beside the plot, so the dot at the end is never cut.
const DOT_ROOM = 8
const DOT_SIZE = 9
const READING_DOT_SIZE = 13
const PAUSE_ICON_SIZE = 18

export function LiveChart(settings: LiveChartProps) {
  const styles = useStyles(createStyles)
  const chart = useLiveChart(settings, {
    plotHeight: PLOT_HEIGHT,
    dotRoom: DOT_ROOM,
  })
  const { words, seconds } = chart

  return (
    <Entrance
      preset={settings.entrance}
      style={[styles.outside, settings.style]}
    >
      <Header chart={chart} />
      <LiveLostNews chart={chart} />

      <LiveChartReader chart={chart} style={styles.frame}>
        <View style={styles.plotRow}>
          <View style={styles.ticks}>
            <LiveChartTicks chart={chart} />
          </View>

          <View style={styles.plot}>
            <LiveChartLevels chart={chart} />

            {chart.isEmpty && (
              <View style={[StyleSheet.absoluteFill, styles.empty]}>
                <Text style={styles.quiet}>{words.empty}</Text>
              </View>
            )}

            <LiveChartFirstLine chart={chart} dotSize={DOT_SIZE} />
            <LiveChartPlot
              chart={chart}
              dotPlaceStyle={styles.dotPlace}
              dotSize={DOT_SIZE}
              dotStyle={styles.dot}
              lostDotStyle={styles.lostDot}
              mirroredStyle={styles.mirrored}
              stripStyle={styles.strip}
              windowStyle={styles.window}
            />
            <LiveChartReadingLine
              chart={chart}
              dotSize={READING_DOT_SIZE}
              dotStyle={styles.readingDot}
              lineStyle={styles.readingLine}
              style={styles.reading}
            />
            <LiveChartTouch chart={chart} />
          </View>
        </View>

        <View aria-hidden={true} style={styles.times}>
          <Text style={styles.quiet}>{words.timeAgo(seconds)}</Text>
          <Text style={styles.quiet}>
            {words.timeAgo(Math.round(seconds / 2))}
          </Text>
          <Text style={styles.quiet}>{words.now}</Text>
        </View>
      </LiveChartReader>
    </Entrance>
  )
}

// The value, what the chart is doing, and the button that pauses it.
function Header({ chart }: { chart: LiveChartState }) {
  const styles = useStyles(createStyles)
  const { words, isPaused, waitingCount } = chart

  return (
    <View style={styles.header}>
      <View style={styles.headerWords}>
        <Text numberOfLines={1} style={styles.value}>
          {chart.valueWords}
        </Text>

        <View style={styles.statusRow}>
          {chart.isReading == false && <StatusMark status={chart.status} />}
          <Text numberOfLines={1} style={styles.status}>
            {chart.statusWords}
          </Text>
          {isPaused && waitingCount > 0 && (
            <Text numberOfLines={1} style={styles.quiet}>
              {words.newValues(waitingCount)}
            </Text>
          )}
        </View>
      </View>

      <PauseButton chart={chart} />
    </View>
  )
}

function PauseButton({ chart }: { chart: LiveChartState }) {
  const { words, handlePausePress } = chart

  if (chart.isPaused) {
    return (
      <Button
        entrance="none"
        icon={<PlayIcon height={PAUSE_ICON_SIZE} width={PAUSE_ICON_SIZE} />}
        label={words.goOn}
        onPress={handlePausePress}
        size="icon"
        style={PAUSE_BUTTON}
        variant="secondary"
      />
    )
  }

  return (
    <Button
      entrance="none"
      icon={<PauseIcon height={PAUSE_ICON_SIZE} width={PAUSE_ICON_SIZE} />}
      label={words.pause}
      onPress={handlePausePress}
      size="icon"
      style={PAUSE_BUTTON}
      variant="ghost"
    />
  )
}

const PAUSE_BUTTON: ViewStyle = { width: 44, height: 44 }

// A full dot, two bars or an empty ring, so the state needs no color.
function StatusMark({ status }: { status: LiveStatus }) {
  const styles = useStyles(createStyles)

  if (status == 'paused') {
    return (
      <View style={styles.pausedMark}>
        <View style={styles.pausedBar} />
        <View style={styles.pausedBar} />
      </View>
    )
  }

  return <View style={[styles.liveMark, status == 'lost' && styles.lostMark]} />
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      gap: design.actionGap,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.dialogGap,
    },
    headerWords: {
      flexShrink: 1,
      alignItems: 'flex-start',
      gap: 2,
    },
    value: {
      color: design.foreground,
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.6,
      textAlign: 'auto',
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      minHeight: LABEL_LINE_HEIGHT + 4,
    },
    status: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      lineHeight: LABEL_LINE_HEIGHT + 2,
    },
    liveMark: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: design.primaryInk,
    },
    lostMark: {
      borderWidth: 2,
      borderColor: design.foreground,
      backgroundColor: design.transparent,
    },
    pausedMark: {
      flexDirection: 'row',
      gap: 2,
    },
    pausedBar: {
      width: 3,
      height: 9,
      borderRadius: 1,
      backgroundColor: design.foreground,
    },
    frame: {
      width: '100%',
      gap: design.captionGap,
      borderRadius: design.radiusMedium,
    },
    plotRow: {
      flexDirection: 'row',
      height: PLOT_HEIGHT,
    },
    ticks: {
      width: SIDE_COLUMN_WIDTH,
    },
    plot: {
      flex: 1,
      marginEnd: DOT_ROOM,
    },
    empty: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    window: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      overflow: 'hidden',
    },
    strip: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: 1,
    },
    dotPlace: {
      position: 'absolute',
      left: 0,
      top: 0,
    },
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
    },
    lostDot: {
      borderWidth: 2,
      backgroundColor: design.background,
    },
    reading: {
      pointerEvents: 'none',
    },
    readingLine: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: design.mutedForeground,
    },
    readingDot: {
      position: 'absolute',
      width: READING_DOT_SIZE,
      height: READING_DOT_SIZE,
      borderRadius: READING_DOT_SIZE / 2,
      borderWidth: 2,
      borderColor: design.background,
    },
    times: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginStart: SIDE_COLUMN_WIDTH,
      marginEnd: DOT_ROOM,
    },
  })

  return styles
}

prepareStyles(createStyles)
