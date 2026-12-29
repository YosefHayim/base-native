import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import {
  describeBarScale,
  describeLineScale,
  describeSharedScale,
  type LineAmount,
  matchLineToBars,
  readAmounts,
} from './bars-with-line-places'
import { BarsWithLinePlot, type PlotDrawing } from './bars-with-line-plot'
import {
  LABEL_LINE_HEIGHT,
  SIDE_COLUMN_WIDTH,
  useIsRightToLeft,
} from './chart-axis'
import type { FormatValue } from './chart-reading'
import { type ChartSeries, listLabels } from './chart-scale'
import { ChartSwatch } from './chart-swatch'
import { describeWindowView } from './chart-window'
import { ChartWindowLabels } from './chart-window-labels'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'
import { useChartReader } from './use-chart-reader'
import { useWords } from './use-words'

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
declare module './language' {
  interface WordsOfControls {
    barsWithLine: BarsWithLineWords
  }
}

interface BarsWithLineProps {
  label: string
  bars: ChartSeries
  // Its numbers belong to the bars with the same label.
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
}

const BARS_HEIGHT = 128
const LINE_HEIGHT = 72
const SHARED_HEIGHT = 176
const MISSING_NUMBER = '–'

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
  const looks = useLooks(describeLooks)
  const shownWords = useWords('barsWithLine', englishWords, words)

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      {bars.readings.length == 0 && (
        <View accessibilityLabel={label} role="group" style={looks.empty}>
          <Text style={looks.place}>{shownWords.empty}</Text>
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
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isRightToLeft = useIsRightToLeft()
  const [width, setWidth] = useState(0)

  const labels = listLabels([bars])
  const barAmounts = readAmounts(bars.readings)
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
    const barAmount = barAmounts[spokenSlot] ?? 0
    const lineAmount = lineAmounts[spokenSlot] ?? null
    let writtenLine = words.noNumber

    if (lineAmount != null) {
      writtenLine = formatLine(lineAmount)
    }

    return `${labels[spokenSlot]}: ${bars.name} ${formatBars(barAmount)}, ${line.name} ${writtenLine}`
  }

  function writeLineAmount(amount: LineAmount) {
    if (amount == null) {
      return MISSING_NUMBER
    }

    return formatLine(amount)
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const shownSlot = slot ?? slotCount - 1
  const barColor = bars.color ?? design.primaryInk
  const lineColor = line.color ?? design.foreground
  const drawing: PlotDrawing = {
    bars: barAmounts,
    line: lineAmounts,
    barColor,
    lineColor,
  }
  const reading = { slot, slotCount, isRightToLeft, onSlotChange: setSlot }

  const lineNumber = (
    <SeriesNumber
      color={lineColor}
      isLine={true}
      name={line.name}
      written={writeLineAmount(lineAmounts[shownSlot] ?? null)}
    />
  )

  const barNumber = (
    <SeriesNumber
      color={barColor}
      isLine={false}
      name={bars.name}
      written={formatBars(barAmounts[shownSlot] ?? 0)}
    />
  )

  return (
    <View {...readerProps} onLayout={measureWidth} style={looks.frame}>
      <Text numberOfLines={1} style={looks.place}>
        {labels[shownSlot]}
      </Text>

      {scale == 'own' && (
        <>
          <View style={looks.field}>
            {lineNumber}
            <BarsWithLinePlot
              drawing={{ ...drawing, bars: [] }}
              height={LINE_HEIGHT}
              plotWidth={plotWidth}
              reading={reading}
              targetScale={describeLineScale(lineAmounts)}
            />
          </View>

          <View style={looks.field}>
            {barNumber}
            <BarsWithLinePlot
              drawing={{ ...drawing, line: [] }}
              height={BARS_HEIGHT}
              plotWidth={plotWidth}
              reading={reading}
              targetScale={describeBarScale(barAmounts)}
            />
          </View>
        </>
      )}

      {scale == 'shared' && (
        <View style={looks.field}>
          <View style={looks.numbers}>
            {barNumber}
            {lineNumber}
          </View>
          <BarsWithLinePlot
            drawing={drawing}
            height={SHARED_HEIGHT}
            plotWidth={plotWidth}
            reading={reading}
            targetScale={describeSharedScale(barAmounts, lineAmounts)}
          />
        </View>
      )}

      <View style={looks.labels}>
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
function SeriesNumber({ name, written, color, isLine }: SeriesNumberProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.number}>
      <View style={looks.nameRow}>
        <ChartSwatch color={color} isLine={isLine} seriesIndex={0} />
        <Text numberOfLines={1} style={looks.name}>
          {name}
        </Text>
      </View>
      <Text numberOfLines={1} style={looks.written}>
        {written}
      </Text>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      // A minus stays in front of its number, also from right to left.
      writingDirection: 'ltr',
    },
    labels: {
      height: LABEL_LINE_HEIGHT,
      marginStart: SIDE_COLUMN_WIDTH,
      marginTop: design.captionGap - design.dialogGap,
    },
  })

  return looks
}

prepareLooks(describeLooks)
