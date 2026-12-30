import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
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
import { MISSING_AMOUNT } from './chart-amounts'
import { LABEL_LINE_HEIGHT, SIDE_COLUMN_WIDTH } from './chart-axis'
import { ChartAmount, countMostLetters } from './chart-details'
import type { FormatValue } from './chart-reading'
import { type ChartSeries, listLabels } from './chart-scale'
import { ChartSwatch } from './chart-swatch'
import { describeWindowView } from './chart-window'
import { ChartWindowLabels } from './chart-window-labels'
import { useChartReader } from './use-chart-reader'

// "own" is for two different units: the line gets a field of its own above the
// bars, so nothing seems to cross. "shared" is for one unit, such as sales and
// their target, and draws the line over the bars.
export type BarsWithLineScale = 'own' | 'shared'

export interface BarsWithLineWords {
  empty: string
  // Only heard, with a screen reader.
  noNumber: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    barsWithLine: BarsWithLineWords
  }
}

interface BarsWithLineProps {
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

interface BarsWithLineFrameProps {
  label: string
  bars: ChartSeries
  line: ChartSeries
  scale: BarsWithLineScale
  formatBars: FormatValue
  formatLine: FormatValue
  words: BarsWithLineWords
}

interface SeriesNumberProps {
  name: string
  written: string
  color: string
  isLine: boolean
  room: number
  mostLetters: number
}

const BARS_HEIGHT = 128
const LINE_HEIGHT = 72
const SHARED_HEIGHT = 176

const englishWords = {
  empty: 'No numbers yet',
  // Only heard, with a screen reader.
  noNumber: 'no number',
}

export function BarsWithLine({
  label,
  bars,
  line,
  scale = 'own',
  formatBars = String,
  formatLine = String,
  words,
  style,
  entrance,
}: BarsWithLineProps) {
  const styles = useStyles(createStyles)
  const shownWords = useWords('barsWithLine', englishWords, words)

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      {bars.readings.length == 0 && (
        <View accessibilityLabel={label} role="group" style={styles.empty}>
          <Text style={styles.place}>{shownWords.empty}</Text>
        </View>
      )}

      {bars.readings.length > 0 && (
        <BarsWithLineFrame
          bars={bars}
          formatBars={formatBars}
          formatLine={formatLine}
          label={label}
          line={line}
          scale={scale}
          words={shownWords}
        />
      )}
    </Entrance>
  )
}

function BarsWithLineFrame({
  label,
  bars,
  line,
  scale,
  formatBars,
  formatLine,
  words,
}: BarsWithLineFrameProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)

  const labels = listLabels([bars])
  const barAmounts = readAmounts(bars.readings)
  const drawnBars = placeMissingAtZero(barAmounts)
  const lineAmounts = matchLineToBars(bars.readings, line.readings)
  const slotCount = labels.length
  const plotWidth = width - SIDE_COLUMN_WIDTH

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
  const barColor = bars.color ?? design.primaryInk
  const lineColor = line.color ?? design.foreground
  const drawing: PlotDrawing = {
    bars: drawnBars,
    line: lineAmounts,
    barColor,
    lineColor,
  }
  const reading = { slot, slotCount, isRightToLeft, onSlotChange: setSlot }

  const writtenBar = writeAmount(barAmounts[shownSlot] ?? null, formatBars)
  const writtenLine = writeAmount(lineAmounts[shownSlot] ?? null, formatLine)
  let roomForNumber = width

  // Both numbers stand beside each other.
  if (scale == 'shared') {
    roomForNumber = (width - design.dialogGap * 2) / 2
  }

  const numberPlace = {
    room: roomForNumber,
    mostLetters: countMostLetters([writtenBar, writtenLine]),
  }

  const lineNumber = (
    <SeriesNumber
      color={lineColor}
      isLine={true}
      name={line.name}
      written={writtenLine}
      {...numberPlace}
    />
  )

  const barNumber = (
    <SeriesNumber
      color={barColor}
      isLine={false}
      name={bars.name}
      written={writtenBar}
      {...numberPlace}
    />
  )

  return (
    <View {...readerProps} onLayout={measureWidth} style={styles.frame}>
      <Text numberOfLines={1} style={styles.place}>
        {labels[shownSlot]}
      </Text>

      {scale == 'own' && (
        <>
          <View style={styles.field}>
            {lineNumber}
            <BarsWithLinePlot
              drawing={{ ...drawing, bars: [] }}
              height={LINE_HEIGHT}
              plotWidth={plotWidth}
              reading={reading}
              targetScale={describeLineScale(lineAmounts)}
            />
          </View>

          <View style={styles.field}>
            {barNumber}
            <BarsWithLinePlot
              drawing={{ ...drawing, line: [] }}
              height={BARS_HEIGHT}
              plotWidth={plotWidth}
              reading={reading}
              targetScale={describeBarScale(drawnBars)}
            />
          </View>
        </>
      )}

      {scale == 'shared' && (
        <View style={styles.field}>
          <View style={styles.numbers}>
            {barNumber}
            {lineNumber}
          </View>
          <BarsWithLinePlot
            drawing={drawing}
            height={SHARED_HEIGHT}
            plotWidth={plotWidth}
            reading={reading}
            targetScale={describeSharedScale(drawnBars, lineAmounts)}
          />
        </View>
      )}

      <View style={styles.labels}>
        {plotWidth > 0 && (
          <ChartWindowLabels
            labels={labels}
            plotWidth={plotWidth}
            view={describeWindowView({
              shownWindow: { first: 0, count: slotCount },
              labels,
              plotWidth,
            })}
          />
        )}
      </View>
    </View>
  )
}

// The name, the sign and the number of a series stand right above its drawing.
function SeriesNumber({
  name,
  written,
  color,
  isLine,
  room,
  mostLetters,
}: SeriesNumberProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.number}>
      <View style={styles.nameRow}>
        <ChartSwatch color={color} isLine={isLine} seriesIndex={0} />
        <Text numberOfLines={1} style={styles.name}>
          {name}
        </Text>
      </View>
      <ChartAmount mostLetters={mostLetters} room={room} style={styles.written}>
        {written}
      </ChartAmount>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    empty: {
      minHeight: SHARED_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    frame: {
      width: '100%',
      gap: design.dialogGap,
      borderRadius: design.radiusMedium,
    },
    place: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    field: {
      gap: design.captionGap,
    },
    numbers: {
      flexDirection: 'row',
      columnGap: design.dialogGap * 2,
    },
    number: {
      flexShrink: 1,
      alignItems: 'flex-start',
    },
    nameRow: {
      maxWidth: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    name: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    written: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    labels: {
      height: LABEL_LINE_HEIGHT,
      marginStart: SIDE_COLUMN_WIDTH,
      marginTop: design.captionGap - design.dialogGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
