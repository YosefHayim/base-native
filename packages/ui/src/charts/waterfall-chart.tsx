import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { G, Line } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { MISSING_AMOUNT } from './chart-amounts'
import { ChartAmount, countMostLetters } from './chart-details'
import { ChartHeading } from './chart-heading'
import { type FormatValue, ReadingArea } from './chart-reading'
import { type PlotSize, readAmountX } from './chart-scale'
import { SeriesBox } from './chart-series-box'
import { useChartReader } from './use-chart-reader'
import {
  describeWaterfallMoment,
  listWaterfallRows,
  mixWaterfallMoments,
  placeWaterfallBar,
  readChangeSinceStart,
  type WaterfallRow,
  type WaterfallRowKind,
  type WaterfallStart,
  type WaterfallStep,
  writeSignedAmount,
} from './waterfall-chart-steps'

export type { WaterfallStart, WaterfallStep } from './waterfall-chart-steps'

export interface WaterfallWords {
  end: string
  change: string
  sinceStart: string
  // Only heard, with a screen reader.
  balance: string
  empty: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    waterfallChart: WaterfallWords
  }
}

interface WaterfallChartProps {
  label: string
  // The balance before the first step. Zero without it.
  start?: WaterfallStart
  steps: readonly WaterfallStep[]
  formatValue?: FormatValue
  risingColor?: string
  fallingColor?: string
  words?: Partial<WaterfallWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface WaterfallFrameProps {
  label: string
  start: WaterfallStart | undefined
  steps: readonly WaterfallStep[]
  formatValue: FormatValue
  risingColor: string | undefined
  fallingColor: string | undefined
  words: WaterfallWords
}

interface WaterfallBarsProps {
  rows: readonly WaterfallRow[]
  width: number
  risingColor: string | undefined
  fallingColor: string | undefined
}

const ROW_HEIGHT = 44
const BAR_HEIGHT = 22
const EMPTY_HEIGHT = 176
// The plate behind the row that is read reaches a little past its words.
const PLATE_MARGIN = 8
// The bars keep their room, and longer amounts are written smaller.
const WIDEST_AMOUNTS = 0.42

// The kinds differ without any color: a total is full, a rise is tinted, a fall
// is only an outline.
const FORM_OF_KIND: Record<WaterfallRowKind, number> = {
  total: 0,
  rise: 2,
  fall: 1,
  unchanged: 1,
}

const englishWords = {
  end: 'End',
  change: 'Change',
  sinceStart: 'Since the start',
  // Only heard, with a screen reader.
  balance: 'balance',
  empty: 'No changes yet',
}

export function WaterfallChart({
  label,
  start,
  steps,
  formatValue = String,
  risingColor,
  fallingColor,
  words,
  style,
  entrance,
}: WaterfallChartProps) {
  const styles = useStyles(createStyles)
  const shownWords = useWords('waterfallChart', englishWords, words)

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      {steps.length == 0 && (
        <View accessibilityLabel={label} role="group" style={styles.empty}>
          <Text style={styles.emptyWords}>{shownWords.empty}</Text>
        </View>
      )}

      {steps.length > 0 && (
        <WaterfallFrame
          fallingColor={fallingColor}
          formatValue={formatValue}
          label={label}
          risingColor={risingColor}
          start={start}
          steps={steps}
          words={shownWords}
        />
      )}
    </Entrance>
  )
}

function WaterfallFrame({
  label,
  start,
  steps,
  formatValue,
  risingColor,
  fallingColor,
  words,
}: WaterfallFrameProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const [barsWidth, setBarsWidth] = useState(0)
  const rows = listWaterfallRows({ start, steps, endName: words.end })
  const rowCount = rows.length
  const mostLetters = countMostLetters(rows.map(writeRowAmount))

  const { slot, setSlot, readerProps } = useChartReader({
    slotCount: rowCount,
    isRightToLeft,
    label,
    writeSlot: writeRow,
  })

  function writeRowAmount(row: WaterfallRow) {
    if (row.isKnown == false) {
      return MISSING_AMOUNT
    }

    if (row.change == null) {
      return formatValue(row.to)
    }

    return writeSignedAmount(row.change, formatValue)
  }

  function writeRow(spokenSlot: number) {
    const row = rows[spokenSlot]

    if (row == null) {
      return ''
    }

    const rowWords = `${row.name}: ${writeRowAmount(row)}`

    // A total already is the balance.
    if (row.change == null) {
      return rowWords
    }

    return `${rowWords}, ${words.balance} ${formatValue(row.to)}`
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function measureBars(event: LayoutChangeEvent) {
    setBarsWidth(event.nativeEvent.layout.width)
  }

  const shownSlot = slot ?? rowCount - 1
  const shownRow = rows[shownSlot]
  let balance = formatValue(shownRow?.to ?? 0)
  let figure = {
    name: words.sinceStart,
    written: writeSignedAmount(
      readChangeSinceStart(rows, shownSlot, start),
      formatValue,
    ),
  }

  if (shownRow?.change != null) {
    figure = {
      name: words.change,
      written: writeSignedAmount(shownRow.change, formatValue),
    }
  }

  // The balance at the start came without a number.
  if (shownRow?.kind == 'total' && shownRow.isKnown == false) {
    balance = MISSING_AMOUNT
  }

  // The rows stand below each other, so only the height of the area is asked.
  const areaSize: PlotSize = {
    width: 0,
    height: rowCount * ROW_HEIGHT,
    pad: 0,
    peak: 1,
  }

  return (
    <View {...readerProps} style={styles.frame}>
      <ChartHeading
        figures={[figure]}
        mainFigure={balance}
        place={shownRow?.name ?? ''}
      />

      <View onLayout={measureWidth} style={styles.rows}>
        {slot != null && (
          <View style={[styles.plate, { top: slot * ROW_HEIGHT }]} />
        )}

        <View style={styles.names}>
          {rows.map(function showName(row, index) {
            const rowName = `name-${index}`

            return (
              <View key={rowName} style={styles.row}>
                <Text
                  numberOfLines={2}
                  style={[
                    styles.name,
                    row.kind == 'total' && styles.totalWords,
                  ]}
                >
                  {row.name}
                </Text>
              </View>
            )
          })}
        </View>

        <View aria-hidden={true} onLayout={measureBars} style={styles.bars}>
          {barsWidth > 0 && (
            <View style={isRightToLeft && styles.mirrored}>
              <WaterfallBars
                fallingColor={fallingColor}
                risingColor={risingColor}
                rows={rows}
                width={barsWidth}
              />
            </View>
          )}
        </View>

        <View style={styles.amounts}>
          {rows.map(function showAmount(row, index) {
            const amountName = `amount-${index}`

            return (
              <View key={amountName} style={[styles.row, styles.amountRow]}>
                <ChartAmount
                  mostLetters={mostLetters}
                  room={width * WIDEST_AMOUNTS}
                  style={[
                    styles.amount,
                    row.kind == 'total' && styles.totalWords,
                  ]}
                >
                  {writeRowAmount(row)}
                </ChartAmount>
              </View>
            )
          })}
        </View>

        <ReadingArea
          axis="horizontal"
          isRightToLeft={isRightToLeft}
          onSlotChange={setSlot}
          size={areaSize}
          slotCount={rowCount}
        />
      </View>
    </View>
  )
}

function WaterfallBars({
  rows,
  width,
  risingColor,
  fallingColor,
}: WaterfallBarsProps) {
  const design = useDesign()
  const target = describeWaterfallMoment(rows)
  const moment = useGlide({
    start: { ...target, reach: 0 },
    target,
    mix: mixWaterfallMoments,
  })
  const height = rows.length * ROW_HEIGHT
  const size: PlotSize = {
    width,
    height,
    pad: 1,
    peak: moment.peak,
    floor: moment.floor,
  }
  const zeroLine = readAmountX(0, size)
  const colorOfKind: Record<WaterfallRowKind, string> = {
    total: design.primaryInk,
    rise: risingColor ?? design.primaryInk,
    fall: fallingColor ?? design.primaryInk,
    unchanged: design.mutedForeground,
  }

  return (
    <Svg height={height} width={width}>
      <Line
        stroke={design.border}
        strokeWidth={1}
        x1={zeroLine}
        x2={zeroLine}
        y1={0}
        y2={height}
      />

      {rows.map(function showBar(row, index) {
        const barName = `bar-${index}`
        const box = placeWaterfallBar(moment, size, {
          row: index,
          rowCount: rows.length,
          rowHeight: ROW_HEIGHT,
          barHeight: BAR_HEIGHT,
        })
        const balancePlace = readAmountX(moment.to[index] ?? 0, size)

        return (
          <G key={barName}>
            {index != rows.length - 1 && (
              <Line
                opacity={moment.reach}
                stroke={design.mutedForeground}
                strokeWidth={1}
                x1={balancePlace}
                x2={balancePlace}
                y1={box.y + BAR_HEIGHT}
                y2={box.y + ROW_HEIGHT}
              />
            )}

            {row.isKnown && (
              <SeriesBox
                box={box}
                color={colorOfKind[row.kind]}
                seriesIndex={FORM_OF_KIND[row.kind]}
              />
            )}
          </G>
        )
      })}
    </Svg>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    empty: {
      minHeight: EMPTY_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    frame: {
      width: '100%',
      gap: design.dialogGap,
      borderRadius: design.radiusMedium,
    },
    rows: {
      flexDirection: 'row',
      columnGap: design.dialogGap,
    },
    plate: {
      position: 'absolute',
      start: -PLATE_MARGIN,
      end: -PLATE_MARGIN,
      height: ROW_HEIGHT,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    row: {
      height: ROW_HEIGHT,
      justifyContent: 'center',
      alignItems: 'flex-start',
    },
    names: {
      width: '28%',
    },
    name: {
      maxWidth: '100%',
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 17,
    },
    bars: {
      flex: 1,
      minWidth: 0,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    amounts: {
      maxWidth: `${WIDEST_AMOUNTS * 100}%`,
    },
    amountRow: {
      alignItems: 'flex-end',
    },
    amount: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    totalWords: {
      color: design.foreground,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
