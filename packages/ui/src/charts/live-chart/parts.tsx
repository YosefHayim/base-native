import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { MILLISECONDS_IN_SECOND } from '../dates-and-times/time-units'
import { useDesign } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import {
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
import { englishWords, type LiveChartWords } from './live-chart-words'
import { useChartReader } from './use-chart-reader'

export interface LiveChartProps {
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

export type LiveStatus = 'live' | 'paused' | 'lost'

// The sizes of the drawing, which the component's file chooses.
export interface LiveChartMeasures {
  plotHeight: number
  // Room beside the plot, so the dot at the end is never cut.
  dotRoom: number
}

// The arrow keys go through the shown time in so many steps.
const READING_STEPS = 100

// A value that is no number is a moment without a value.
function leaveGap(point: LivePoint): LivePoint {
  if (point.value == null || Number.isFinite(point.value)) {
    return point
  }

  return { ...point, value: null }
}

export function useLiveChart(
  settings: LiveChartProps,
  measures: LiveChartMeasures,
) {
  const {
    label,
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
  } = settings
  const design = useDesign()
  const words = useWords('liveChart', englishWords, settings.words)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const points = settings.points.map(leaveGap)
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
  const plotWidth = width - SIDE_COLUMN_WIDTH - measures.dotRoom
  const span = seconds * MILLISECONDS_IN_SECOND
  const ruler: LiveRuler = {
    plotWidth,
    span,
    gapAfter: readUsualGap(shownPoints, span),
  }

  if (gapAfter != null) {
    ruler.gapAfter = gapAfter * MILLISECONDS_IN_SECOND
  }

  function readTimeOfSlot(slot: number) {
    return endTime - ruler.span * (1 - (slot + 0.5) / READING_STEPS)
  }

  function writeTimeAgo(time: number) {
    const secondsAgo = Math.round((endTime - time) / MILLISECONDS_IN_SECOND)

    if (secondsAgo <= 0) {
      return words.now
    }

    return words.timeAgo(secondsAgo)
  }

  function writeSlot(slot: number) {
    const time = readTimeOfSlot(slot)
    const point = readValueAt(shownPoints, time, ruler)

    if (point == null) {
      return `${words.noData}, ${writeTimeAgo(time)}`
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
    height: measures.plotHeight,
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

  let valueWords = '–'

  if (shownPoint != null) {
    valueWords = formatValue(shownPoint.value)
  }

  const isEmpty = shownPoints.length == 0

  return {
    words,
    valueWords,
    status,
    statusWords: readWords ?? writeStatus(status, words),
    isReading: readWords != null,
    isPaused,
    waitingCount: countLaterPoints(points, endTime),
    handlePausePress,
    connected,
    seconds,
    points: shownPoints,
    endTime,
    ruler,
    scale,
    size,
    writeTick,
    isEmpty,
    isMeasured: plotWidth > 0 && isEmpty == false,
    isRightToLeft,
    lineColor: color ?? design.primaryInk,
    shownPoint,
    slot,
    setSlot,
    readerProps,
    measureWidth,
  }
}

export type LiveChartState = ReturnType<typeof useLiveChart>

// Tells a screen reader when the connection is lost.
export function LiveLostNews({ chart }: { chart: LiveChartState }) {
  let news = ''

  if (chart.connected == false) {
    news = chart.words.connectionLost
  }

  return <Announcement words={news} />
}

export function LiveChartReader({
  chart,
  style,
  children,
}: {
  chart: LiveChartState
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <View {...chart.readerProps} onLayout={chart.measureWidth} style={style}>
      {children}
    </View>
  )
}

export function LiveChartTicks({ chart }: { chart: LiveChartState }) {
  if (chart.isEmpty) {
    return null
  }

  return (
    <TickColumn
      scale={chart.scale}
      size={chart.size}
      writeAmount={chart.writeTick}
    />
  )
}

export function LiveChartLevels({ chart }: { chart: LiveChartState }) {
  if (chart.isEmpty) {
    return null
  }

  return <LevelLines scale={chart.scale} size={chart.size} />
}

// The line before the width is known.
export function LiveChartFirstLine({
  chart,
  dotSize,
}: {
  chart: LiveChartState
  dotSize: number
}) {
  if (chart.isMeasured || chart.isEmpty) {
    return null
  }

  return (
    <LiveFirstPlot
      color={chart.lineColor}
      dotSize={dotSize}
      endTime={chart.endTime}
      isMirrored={chart.isRightToLeft}
      points={chart.points}
      ruler={chart.ruler}
      size={chart.size}
    />
  )
}

export function LiveChartTouch({ chart }: { chart: LiveChartState }) {
  if (chart.isMeasured == false) {
    return null
  }

  return (
    <ReadingArea
      axis="vertical"
      isRightToLeft={chart.isRightToLeft}
      onSlotChange={chart.setSlot}
      size={chart.size}
      slotCount={READING_STEPS}
    />
  )
}

interface LivePlotProps {
  chart: LiveChartState
  dotSize: number
  mirroredStyle: StyleProp<ViewStyle>
  windowStyle: StyleProp<ViewStyle>
  stripStyle: StyleProp<ViewStyle>
  dotPlaceStyle: StyleProp<ViewStyle>
  dotStyle: StyleProp<ViewStyle>
  lostDotStyle: StyleProp<ViewStyle>
}

const FROM_THE_LEFT: ViewStyle = { direction: 'ltr' }

export function LiveChartPlot(props: LivePlotProps) {
  if (props.chart.isMeasured == false) {
    return null
  }

  return <MovingPlot {...props} />
}

function MovingPlot({
  chart,
  dotSize,
  mirroredStyle,
  windowStyle,
  stripStyle,
  dotPlaceStyle,
  dotStyle,
  lostDotStyle,
}: LivePlotProps) {
  const { points, endTime, ruler, size, lineColor: color } = chart
  const { connected, isRightToLeft } = chart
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
        isRightToLeft && mirroredStyle,
      ]}
    >
      <View style={[windowStyle, { width: ruler.plotWidth }]}>
        <LiveChartSlide
          across={ruler.plotWidth - readStripPlace(endTime, originTile, ruler)}
          down={0}
          key={originTile}
          milliseconds={milliseconds}
          style={stripStyle}
        >
          <LiveStrip
            color={color}
            endTime={endTime}
            gapLabel={chart.words.noData}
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
          across={ruler.plotWidth - dotSize / 2}
          down={readAmountY(lastValue, size) - dotSize / 2}
          milliseconds={milliseconds}
          style={dotPlaceStyle}
        >
          <View
            style={[
              dotStyle,
              { backgroundColor: color },
              connected == false && lostDotStyle,
              connected == false && { borderColor: color },
            ]}
          />
        </LiveChartSlide>
      )}
    </View>
  )
}

interface ReadingLineProps {
  chart: LiveChartState
  style: StyleProp<ViewStyle>
  lineStyle: StyleProp<ViewStyle>
  dotStyle: StyleProp<ViewStyle>
  dotSize: number
}

// Where a finger, a mouse or the keys are reading.
export function LiveChartReadingLine({
  chart,
  style,
  lineStyle,
  dotStyle,
  dotSize,
}: ReadingLineProps) {
  const { slot, size, shownPoint, lineColor } = chart

  if (chart.isMeasured == false || slot == null) {
    return null
  }

  const across = readSlotCenter({
    slot,
    slotCount: READING_STEPS,
    room: size.width,
  })

  return (
    <View aria-hidden={true} style={[StyleSheet.absoluteFill, style]}>
      <View style={[lineStyle, { start: across }]} />

      {shownPoint != null && (
        <View
          style={[
            dotStyle,
            {
              start: across - dotSize / 2,
              top: readAmountY(shownPoint.value, size) - dotSize / 2,
              backgroundColor: lineColor,
            },
          ]}
        />
      )}
    </View>
  )
}

function useCalmScale({
  points,
  ruler,
  min,
  max,
}: {
  points: readonly LivePoint[]
  ruler: LiveRuler
  min: number | undefined
  max: number | undefined
}) {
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
