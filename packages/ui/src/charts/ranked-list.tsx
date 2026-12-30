import { useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { useLocale } from '../design/locale'
import { mixAmounts, useGlide } from '../hooks/use-glide'
import { useGlidingPlace } from '../hooks/use-gliding-place'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { writeKnownAmount } from './chart-amounts'
import {
  ChartAmount,
  ChartDetails,
  ChartEmpty,
  type ChartFigure,
  countMostLetters,
} from './chart-details'
import type { FormatValue } from './chart-reading'
import { writeExactShare } from './chart-share'
import {
  type BarScale,
  describeBarScale,
  type PlacedRow,
  placeBar,
  placeRows,
  type RankedListRow,
} from './ranked-list-rules'

export type { RankedListRow } from './ranked-list-rules'

export interface RankedListWords {
  ofEverything: string
  behindNext: string
  aheadOfNext: string
  empty: string
  showFewer: string
  showAll: (count: number) => string
  // Only heard, with a screen reader.
  place: (place: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    rankedList: RankedListWords
  }
}

interface RankedListProps {
  label: string
  // In any order. The list sorts them.
  rows: readonly RankedListRow[]
  // The name of the row whose details are shown.
  value?: string
  defaultValue?: string
  onValueChange?: (rowName: string) => void
  formatValue?: FormatValue
  // A button below shows the rest.
  mostRows?: number
  words?: Partial<RankedListWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface RankedRowProps {
  row: PlacedRow
  top: number
  scale: BarScale
  isShown: boolean
  amount: string
  roomForAmount: number
  mostLetters: number
  spokenRow: string
  onPress: () => void
}

interface RowBarProps {
  row: PlacedRow
  scale: BarScale
}

const englishWords = {
  ofEverything: 'of everything',
  behindNext: 'behind the next one up',
  aheadOfNext: 'ahead of the next one',
  empty: 'Nothing to compare yet',
  showFewer: 'Show fewer',
  showAll(count: number) {
    return `Show all ${count}`
  },
  // Only heard, with a screen reader.
  place(place: number) {
    return `Place ${place}`
  },
}

export function RankedList({
  label,
  rows,
  value,
  defaultValue,
  onValueChange,
  formatValue = String,
  mostRows = 5,
  words: passedWords,
  style,
  entrance,
}: RankedListProps) {
  const styles = useStyles(createStyles)
  const words = useWords('rankedList', englishWords, passedWords)
  const locale = useLocale()
  const [currentName, changeCurrentName] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [showsAll, setShowsAll] = useState(false)
  const [width, setWidth] = useState(0)

  const placedRows = placeRows(rows)
  const scale = describeBarScale(rows)
  const hasMoreRows = placedRows.length > mostRows
  let visibleRows = placedRows

  if (showsAll == false) {
    visibleRows = placedRows.slice(0, mostRows)
  }

  // Also a row that waits behind the button has its details below.
  const chosenRow = placedRows.find(function isChosen({ name }) {
    return name == currentName
  })

  const shownRow = chosenRow ?? placedRows[0]

  function writeAmount({ amount }: PlacedRow) {
    return writeKnownAmount(amount, formatValue)
  }

  function writeSpokenRow(row: PlacedRow) {
    const nameAndAmount = `${row.name}, ${writeAmount(row)}`

    if (row.place == null) {
      return nameAndAmount
    }

    return `${words.place(row.place)}, ${nameAndAmount}`
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function toggleRows() {
    setShowsAll(showsAll == false)
  }

  if (shownRow == null) {
    return (
      <Entrance preset={entrance} style={[styles.frame, style]}>
        <View accessibilityLabel={label} role="group">
          <ChartEmpty>{words.empty}</ChartEmpty>
        </View>
      </Entrance>
    )
  }

  const figures: ChartFigure[] = []

  if (shownRow.share != null) {
    figures.push({
      figure: writeExactShare(shownRow.share, locale),
      label: words.ofEverything,
    })
  }

  if (shownRow.behind != null) {
    figures.push({
      figure: formatValue(shownRow.behind),
      label: words.behindNext,
    })
  }

  if (shownRow.ahead != null) {
    figures.push({
      figure: formatValue(shownRow.ahead),
      label: words.aheadOfNext,
    })
  }

  // Zeros alone, or one row below zero, have nothing to be compared with.
  if (figures.length == 0) {
    figures.push({ figure: writeAmount(shownRow), label })
  }

  const mostLetters = countMostLetters(visibleRows.map(writeAmount))

  let moreLabel = words.showAll(placedRows.length)

  if (showsAll) {
    moreLabel = words.showFewer
  }

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View
        accessibilityLabel={label}
        onLayout={measureWidth}
        role="group"
        style={[styles.rows, { height: visibleRows.length * ROW_HEIGHT }]}
      >
        {visibleRows.map(function showRow(row, index) {
          function chooseRow() {
            changeCurrentName(row.name)
          }

          return (
            <RankedRow
              amount={writeAmount(row)}
              isShown={row == shownRow}
              key={row.name}
              mostLetters={mostLetters}
              onPress={chooseRow}
              roomForAmount={width * WIDEST_AMOUNTS}
              row={row}
              scale={scale}
              spokenRow={writeSpokenRow(row)}
              top={index * ROW_HEIGHT}
            />
          )
        })}
      </View>

      {hasMoreRows && (
        <Button
          entrance="none"
          label={moreLabel}
          onPress={toggleRows}
          variant="outline"
        />
      )}

      <ChartDetails figures={figures} name={shownRow.name} />
    </Entrance>
  )
}

function RankedRow({
  row,
  top,
  scale,
  isShown,
  amount,
  roomForAmount,
  mostLetters,
  spokenRow,
  onPress,
}: RankedRowProps) {
  const styles = useStyles(createStyles)
  const place = useGlidingPlace(top)

  return (
    <Animated.View
      style={[styles.movingRow, { transform: [{ translateY: place }] }]}
    >
      <Pressable
        accessibilityLabel={spokenRow}
        accessibilityRole="button"
        aria-selected={isShown}
        aria-pressed={isShown}
        onPress={onPress}
        style={[styles.row, isShown && styles.shownRow]}
      >
        <Text style={styles.place}>{row.place}</Text>

        <View style={styles.nameAndBar}>
          <View style={styles.nameLine}>
            <Text numberOfLines={1} style={styles.name}>
              {row.name}
            </Text>
            <ChartAmount
              mostLetters={mostLetters}
              room={roomForAmount}
              style={styles.amount}
            >
              {amount}
            </ChartAmount>
          </View>

          <RowBar row={row} scale={scale} />
        </View>
      </Pressable>
    </Animated.View>
  )
}

function RowBar({ row, scale }: RowBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { start, length } = placeBar(row.amount, scale)
  const target = [start, length]
  const [shownStart = 0, shownLength = 0] = useGlide({
    start: target,
    target,
    mix: mixAmounts,
  })
  const zeroPlace = placeBar(0, scale).start
  let color = row.color ?? design.primaryInk

  // Below zero is told by the side, the minus and a quieter bar.
  if (row.amount < 0) {
    color = row.color ?? design.mutedForeground
  }

  const barLook = {
    start: writePercent(shownStart),
    width: writePercent(shownLength),
    backgroundColor: color,
  }

  return (
    <View aria-hidden={true} style={styles.barRoom}>
      {row.place != null && row.amount != 0 && (
        <View style={[styles.bar, barLook]} testID={`bar-${row.name}`} />
      )}

      <View style={[styles.zero, { start: writePercent(zeroPlace) }]} />
    </View>
  )
}

function writePercent(share: number): `${number}%` {
  return `${share * 100}%`
}

// The name keeps its room, and longer amounts are written smaller.
const WIDEST_AMOUNTS = 0.5
const ROW_HEIGHT = 56
const ROW_INSET = 10
const NAME_LINE = 20
const BAR_GAP = 6
const BAR_HEIGHT = 8

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 16,
    },
    rows: {
      marginHorizontal: -ROW_INSET,
    },
    movingRow: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
    },
    row: {
      height: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: ROW_INSET,
      borderRadius: design.radiusMedium,
      ...drawInsideRing(design.radiusMedium, 0),
    },
    shownRow: {
      backgroundColor: design.secondary,
    },
    place: {
      minWidth: 18,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: NAME_LINE,
      // On the line of the name, not between the name and its bar.
      alignSelf: 'flex-start',
      marginTop: (ROW_HEIGHT - NAME_LINE - BAR_GAP - BAR_HEIGHT) / 2,
    },
    nameAndBar: {
      flex: 1,
      minWidth: 0,
      gap: BAR_GAP,
    },
    nameLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    name: {
      flex: 1,
      minWidth: 0,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: NAME_LINE,
    },
    amount: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: NAME_LINE,
    },
    barRoom: {
      height: BAR_HEIGHT,
    },
    bar: {
      position: 'absolute',
      top: 0,
      height: BAR_HEIGHT,
      // A tiny amount is not nothing.
      minWidth: 2,
      borderRadius: 2,
    },
    zero: {
      position: 'absolute',
      top: -2,
      bottom: -2,
      width: 1,
      backgroundColor: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
