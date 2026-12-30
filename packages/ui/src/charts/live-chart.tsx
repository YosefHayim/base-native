import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { PauseIcon } from '../icons/single/pause-glyph'
import { PlayIcon } from '../icons/single/play-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  LABEL_LINE_HEIGHT,
  LevelLines,
  PLOT_PAD,
  SIDE_COLUMN_WIDTH,
  TickColumn,
} from './chart-axis'
import {
  describeRangeScale,
  mixRangeScales,
  type RangeScale,
  writeRangeTick,
} from './chart-range'
import { type FormatValue, ReadingArea } from './chart-reading'
import { type PlotSize, readAmountY, readSlotCenter } from './chart-scale'
import { LiveFirstPlot } from './live-chart-first-plot'
import {
  countLaterPoints,
  keepCalmScale,
  type LivePoint,
  type LiveRuler,
  type MeasuredPoint,
  pickReadableValue,
  readAmountRange,
  readOriginTile,
  readSlideMilliseconds,
  readStripPlace,
  readUsualGap,
  readValueAt,
} from './live-chart-line'
import { LiveChartSlide } from './live-chart-slide'
import { LiveStrip } from './live-chart-strip'
import { useChartReader } from './use-chart-reader'

export type { LivePoint } from './live-chart-line'

export interface LiveChartWords {
  live: string
  paused: string
  connectionLost: string
  noData: string
  now: string
  pause: string
  goOn: string
  empty: string
  timeAgo: (seconds: number) => string
  // How many values came in while the chart stands still.
  newValues: (count: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    liveChart: LiveChartWords
  }
}

interface LiveChartProps {
  label: string
  // From the oldest to the newest. Add new ones at the end.
  points: readonly LivePoint[]
  // How much time the chart shows.
  seconds?: number
  paused?: boolean
  defaultPaused?: boolean
  onPausedChange?: (nextPaused: boolean) => void
  connected?: boolean
  // So many seconds without a value are a gap in the line.
  gapAfter?: number
  // The scale always reaches these two, and further when a value does.
  min?: number
  max?: number
  color?: string
  formatValue?: FormatValue
  formatTick?: FormatValue
  words?: Partial<LiveChartWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface LivePlotProps {
  points: readonly LivePoint[]
  endTime: number
  ruler: LiveRuler
  size: PlotSize
  color: string
  gapLabel: string
  connected: boolean
  isRightToLeft: boolean
}

interface HeaderProps {
  shownPoint: MeasuredPoint | null
  // Only while somebody reads.
  readWords: string | null
  status: LiveStatus
  waitingCount: number
  isPaused: boolean
  words: LiveChartWords
  formatValue: FormatValue
  onPausePress: () => void
}

interface ReadingLineProps {
  across: number
  point: MeasuredPoint | null
  size: PlotSize
  color: string
}

type LiveStatus = 'live' | 'paused' | 'lost'

const LIVE_PLOT_HEIGHT = 168
// Room beside the plot, so the dot at the end is never cut.
const DOT_ROOM = 8
const DOT_SIZE = 9
// The arrow keys go through the shown time in so many steps.
const READING_STEPS = 100
const MILLISECONDS = 1000

const englishWords = {
  live: 'Live',
  paused: 'Paused',
  connectionLost: 'Connection lost',
  noData: 'No data',
  now: 'now',
  // Only heard, with a screen reader.
  pause: 'Pause',
  // Only heard, with a screen reader.
  goOn: 'Continue',
  empty: 'Waiting for the first value',
  timeAgo(seconds: number) {
    if (seconds < 60) {
      return `${seconds} s ago`
    }

    const minutes = Math.floor(seconds / 60)
    const restSeconds = seconds % 60

    if (restSeconds == 0) {
      return `${minutes} min ago`
    }

    return `${minutes} min ${restSeconds} s ago`
  },
  newValues(count: number) {
    return `${count} new`
  },
}

export function LiveChart({
  label,
  points,
  seconds = 60,
  paused,
  defaultPaused = false,
  onPausedChange,
  connected = true,
  gapAfter,
  min,
  max,
  color,
  formatValue = String,
  formatTick,
  words,
  style,
  entrance,
}: LiveChartProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const shownWords = useWords('liveChart', englishWords, words)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const { isOpen: isPaused, changeOpen: changePaused } = useControlledOpen(
    paused,
    defaultPaused,
    onPausedChange,
  )

  // The values from the moment the chart was told to stand still. New ones wait.
  const [heldPoints, setHeldPoints] = useState<readonly LivePoint[] | null>(
    null,
  )
  const shownPoints = heldPoints ?? points
  const endTime = shownPoints.at(-1)?.time ?? 0
  const plotWidth = width - SIDE_COLUMN_WIDTH - DOT_ROOM
  const span = seconds * MILLISECONDS
  const ruler: LiveRuler = {
    plotWidth,
    span,
    gapAfter: readUsualGap(shownPoints, span),
  }

  if (gapAfter != null) {
    ruler.gapAfter = gapAfter * MILLISECONDS
  }

  function readTimeOfSlot(slot: number) {
    return endTime - ruler.span * (1 - (slot + 0.5) / READING_STEPS)
  }

  function writeTimeAgo(time: number) {
    const secondsAgo = Math.round((endTime - time) / MILLISECONDS)

    if (secondsAgo <= 0) {
      return shownWords.now
    }

    return shownWords.timeAgo(secondsAgo)
  }

  function writeSlot(slot: number) {
    const time = readTimeOfSlot(slot)
    const point = readValueAt(shownPoints, time, ruler)

    if (point == null) {
      return `${shownWords.noData}, ${writeTimeAgo(time)}`
    }

    return `${formatValue(point.value)}, ${writeTimeAgo(time)}`
  }

  const { slot, setSlot, readerProps } = useChartReader({
    slotCount: READING_STEPS,
    isRightToLeft,
    label,
    writeSlot,
  })

  // It also waits while somebody reads, so no value runs away from the finger.
  const isHeld = isPaused || slot != null

  if (isHeld && heldPoints == null) {
    setHeldPoints(points)
  }

  if (isHeld == false && heldPoints != null) {
    setHeldPoints(null)
  }

  const targetScale = useCalmScale({ points: shownPoints, ruler, min, max })
  const scale = useGlide({
    start: targetScale,
    target: targetScale,
    mix: mixRangeScales,
  })
  const size: PlotSize = {
    width: plotWidth,
    height: LIVE_PLOT_HEIGHT,
    pad: PLOT_PAD,
    peak: scale.peak,
    floor: scale.floor,
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function handlePausePress() {
    changePaused(isPaused == false)
  }

  function writeTick(amount: number) {
    if (formatTick != null) {
      return formatTick(amount)
    }

    return writeRangeTick(amount, scale)
  }

  let status: LiveStatus = 'live'

  if (connected == false) {
    status = 'lost'
  }

  if (isPaused) {
    status = 'paused'
  }

  let shownPoint = pickReadableValue(shownPoints)
  let readWords: string | null = null

  // A line that stands still says exactly where it ends.
  if (status != 'live') {
    shownPoint = readValueAt(shownPoints, endTime, ruler)
  }

  if (slot != null) {
    const readTime = readTimeOfSlot(slot)

    shownPoint = readValueAt(shownPoints, readTime, ruler)
    readWords = writeTimeAgo(readTime)
  }

  const isEmpty = shownPoints.length == 0
  const isMeasured = plotWidth > 0 && isEmpty == false
  const lineColor = color ?? design.primaryInk

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <Header
        formatValue={formatValue}
        isPaused={isPaused}
        onPausePress={handlePausePress}
        readWords={readWords}
        shownPoint={shownPoint}
        status={status}
        waitingCount={countLaterPoints(points, endTime)}
        words={shownWords}
      />

      <Announcement
        words={pickAnnouncement(connected, shownWords.connectionLost)}
      />

      <View {...readerProps} onLayout={measureWidth} style={styles.frame}>
        <View style={styles.plotRow}>
          <View style={styles.ticks}>
            {isEmpty == false && (
              <TickColumn scale={scale} size={size} writeAmount={writeTick} />
            )}
          </View>

          <View style={styles.plot}>
            {isEmpty == false && <LevelLines scale={scale} size={size} />}

            {isEmpty && (
              <View style={[StyleSheet.absoluteFill, styles.empty]}>
                <Text style={styles.quiet}>{shownWords.empty}</Text>
              </View>
            )}

            {isMeasured == false && isEmpty == false && (
              <LiveFirstPlot
                color={lineColor}
                dotSize={DOT_SIZE}
                endTime={endTime}
                isMirrored={isRightToLeft}
                points={shownPoints}
                ruler={ruler}
                size={size}
              />
            )}

            {isMeasured && (
              <LivePlot
                color={lineColor}
                connected={connected}
                endTime={endTime}
                gapLabel={shownWords.noData}
                isRightToLeft={isRightToLeft}
                points={shownPoints}
                ruler={ruler}
                size={size}
              />
            )}

            {isMeasured && slot != null && (
              <ReadingLine
                across={readSlotCenter({
                  slot,
                  slotCount: READING_STEPS,
                  room: plotWidth,
                })}
                color={lineColor}
                point={shownPoint}
                size={size}
              />
            )}

            {isMeasured && (
              <ReadingArea
                axis="vertical"
                isRightToLeft={isRightToLeft}
                onSlotChange={setSlot}
                size={size}
                slotCount={READING_STEPS}
              />
            )}
          </View>
        </View>

        <View aria-hidden={true} style={styles.times}>
          <Text style={styles.quiet}>{shownWords.timeAgo(seconds)}</Text>
          <Text style={styles.quiet}>
            {shownWords.timeAgo(Math.round(seconds / 2))}
          </Text>
          <Text style={styles.quiet}>{shownWords.now}</Text>
        </View>
      </View>
    </Entrance>
  )
}

function pickAnnouncement(connected: boolean, lostWords: string): string {
  if (connected) {
    return ''
  }

  return lostWords
}

interface CalmScaleRequest {
  points: readonly LivePoint[]
  ruler: LiveRuler
  min: number | undefined
  max: number | undefined
}

function useCalmScale({ points, ruler, min, max }: CalmScaleRequest) {
  const endTime = points.at(-1)?.time ?? 0
  const range = readAmountRange({
    points,
    startTime: endTime - ruler.span,
    endTime,
  })
  const [scale, setScale] = useState<RangeScale | null>(null)

  if (range == null) {
    return scale ?? describeRangeScale({ lowest: min ?? 0, highest: max ?? 1 })
  }

  const calmScale = keepCalmScale(scale, {
    lowest: Math.min(range.lowest, min ?? range.lowest),
    highest: Math.max(range.highest, max ?? range.highest),
  })

  if (calmScale != scale) {
    setScale(calmScale)
  }

  return calmScale
}

function Header({
  shownPoint,
  readWords,
  status,
  waitingCount,
  isPaused,
  words,
  formatValue,
  onPausePress,
}: HeaderProps) {
  const styles = useStyles(createStyles)
  let valueWords = '–'

  if (shownPoint != null) {
    valueWords = formatValue(shownPoint.value)
  }

  return (
    <View style={styles.header}>
      <View style={styles.headerWords}>
        <Text numberOfLines={1} style={styles.value}>
          {valueWords}
        </Text>

        <View style={styles.statusRow}>
          {readWords == null && <StatusMark status={status} />}
          <Text numberOfLines={1} style={styles.status}>
            {readWords ?? writeStatus(status, words)}
          </Text>
          {isPaused && waitingCount > 0 && (
            <Text numberOfLines={1} style={styles.quiet}>
              {words.newValues(waitingCount)}
            </Text>
          )}
        </View>
      </View>

      <PauseButton isPaused={isPaused} onPress={onPausePress} words={words} />
    </View>
  )
}

interface PauseButtonProps {
  isPaused: boolean
  words: LiveChartWords
  onPress: () => void
}

function PauseButton({ isPaused, words, onPress }: PauseButtonProps) {
  if (isPaused) {
    return (
      <Button
        entrance="none"
        icon={<PlayIcon height={18} width={18} />}
        label={words.goOn}
        onPress={onPress}
        size="icon"
        style={PAUSE_BUTTON}
        variant="secondary"
      />
    )
  }

  return (
    <Button
      entrance="none"
      icon={<PauseIcon height={18} width={18} />}
      label={words.pause}
      onPress={onPress}
      size="icon"
      style={PAUSE_BUTTON}
      variant="ghost"
    />
  )
}

const PAUSE_BUTTON: ViewStyle = { width: 44, height: 44 }

function writeStatus(status: LiveStatus, words: LiveChartWords): string {
  switch (status) {
    case 'live':
      return words.live

    case 'paused':
      return words.paused

    case 'lost':
      return words.connectionLost
  }
}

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

function LivePlot({
  points,
  endTime,
  ruler,
  size,
  color,
  gapLabel,
  connected,
  isRightToLeft,
}: LivePlotProps) {
  const styles = useStyles(createStyles)
  const [slide, setSlide] = useState({ endTime, step: 0 })

  if (slide.endTime != endTime) {
    setSlide({ endTime, step: endTime - slide.endTime })
  }

  const milliseconds = readSlideMilliseconds(slide.step, ruler.span)
  const originTile = readOriginTile(endTime, ruler)
  const lastValue = points.at(-1)?.value

  return (
    // Drawn from the left, and turned around as a whole where reading starts at
    // the right.
    <View
      aria-hidden={true}
      dir="ltr"
      style={[
        StyleSheet.absoluteFill,
        Platform.OS != 'web' && FROM_THE_LEFT,
        isRightToLeft && styles.mirrored,
      ]}
    >
      <View style={[styles.window, { width: ruler.plotWidth }]}>
        <LiveChartSlide
          across={ruler.plotWidth - readStripPlace(endTime, originTile, ruler)}
          down={0}
          key={originTile}
          milliseconds={milliseconds}
          style={styles.strip}
        >
          <LiveStrip
            color={color}
            endTime={endTime}
            gapLabel={gapLabel}
            isMirrored={isRightToLeft}
            originTile={originTile}
            points={points}
            ruler={ruler}
            size={size}
            // One more window, for the way back after a pause.
            startTime={endTime - ruler.span * 2}
          />
        </LiveChartSlide>
      </View>

      {lastValue != null && (
        <LiveChartSlide
          across={ruler.plotWidth - DOT_SIZE / 2}
          down={readAmountY(lastValue, size) - DOT_SIZE / 2}
          milliseconds={milliseconds}
          style={styles.dotPlace}
        >
          <View
            style={[
              styles.dot,
              { backgroundColor: color },
              connected == false && styles.lostDot,
              connected == false && { borderColor: color },
            ]}
          />
        </LiveChartSlide>
      )}
    </View>
  )
}

const FROM_THE_LEFT: ViewStyle = { direction: 'ltr' }

function ReadingLine({ across, point, size, color }: ReadingLineProps) {
  const styles = useStyles(createStyles)

  return (
    <View aria-hidden={true} style={[StyleSheet.absoluteFill, styles.reading]}>
      <View style={[styles.readingLine, { start: across }]} />

      {point != null && (
        <View
          style={[
            styles.readingDot,
            {
              start: across - READING_DOT_SIZE / 2,
              top: readAmountY(point.value, size) - READING_DOT_SIZE / 2,
              backgroundColor: color,
            },
          ]}
        />
      )}
    </View>
  )
}

const READING_DOT_SIZE = 13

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
      height: LIVE_PLOT_HEIGHT,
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
