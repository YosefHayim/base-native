// How a ranked list works. How it looks is in ranked-list.tsx.
import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../../design/design-provider'
import { useLocale } from '../../design/locale'
import { mixAmounts, useGlide } from '../../hooks/use-glide'
import { useGlidingPlace } from '../../hooks/use-gliding-place'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { writeKnownAmount } from '../chart/amounts'
import {
  ChartAmount,
  ChartDetails,
  ChartEmpty,
  type ChartFigure,
  countMostLetters,
} from '../chart/details'
import type { FormatValue } from '../chart/reading'
import { writeExactShare } from '../chart/share'
import {
  type BarScale,
  describeBarScale,
  type PlacedRow,
  placeBar,
  placeRows,
  type RankedListRow,
} from './rules'
import { englishWords, type RankedListWords } from './words'

export interface RankedListProps {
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

export interface RankedRow {
  row: PlacedRow
  isShown: boolean
}

interface RankedListRootProps extends RankedListProps {
  boxStyle: StyleProp<ViewStyle>
  rowsStyle: StyleProp<ViewStyle>
  movingRowStyle: StyleProp<ViewStyle>
  rowHeight: number
  // The share of the width the amounts may take, from 0 to 1.
  widestAmounts: number
  renderRow: (rankedRow: RankedRow) => ReactNode
  renderShowMore: (label: string, onPress: () => void) => ReactNode
}

interface RankedRowSurroundings {
  amount: string
  roomForAmount: number
  mostLetters: number
  scale: BarScale
}

interface RankedRowPressProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface RankedRowBarProps {
  row: PlacedRow
  style: StyleProp<ViewStyle>
  barStyle: StyleProp<ViewStyle>
  zeroStyle: StyleProp<ViewStyle>
}

interface SharedRankedRow extends RankedRowSurroundings {
  isShown: boolean
  spokenRow: string
  onPress: () => void
}

interface MovingRowProps {
  top: number
  style: StyleProp<ViewStyle>
  children: ReactNode
}

const SharedRow = createContext<SharedRankedRow | null>(null)

function useRankedRow() {
  const row = useContext(SharedRow)

  if (row == null) {
    throw new Error('A part of a ranked row belongs inside RankedListRoot.')
  }

  return row
}

export function RankedListRoot({
  label,
  rows,
  value,
  defaultValue,
  onValueChange,
  formatValue = String,
  mostRows = 5,
  words: passedWords,
  entrance,
  boxStyle,
  rowsStyle,
  movingRowStyle,
  rowHeight,
  widestAmounts,
  renderRow,
  renderShowMore,
}: RankedListRootProps) {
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
      <Entrance preset={entrance} style={boxStyle}>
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
    <Entrance preset={entrance} style={boxStyle}>
      <View
        accessibilityLabel={label}
        onLayout={measureWidth}
        role="group"
        style={[rowsStyle, { height: visibleRows.length * rowHeight }]}
      >
        {visibleRows.map(function showRow(row, index) {
          function chooseRow() {
            changeCurrentName(row.name)
          }

          const isShown = row == shownRow
          const sharedRow = {
            isShown,
            amount: writeAmount(row),
            mostLetters,
            roomForAmount: width * widestAmounts,
            scale,
            spokenRow: writeSpokenRow(row),
            onPress: chooseRow,
          }

          return (
            <MovingRow
              key={row.name}
              style={movingRowStyle}
              top={index * rowHeight}
            >
              <SharedRow value={sharedRow}>
                {renderRow({ row, isShown })}
              </SharedRow>
            </MovingRow>
          )
        })}
      </View>

      {hasMoreRows && renderShowMore(moreLabel, toggleRows)}

      <ChartDetails figures={figures} name={shownRow.name} />
    </Entrance>
  )
}

// A row slides to its new place when the order changes.
function MovingRow({ top, style, children }: MovingRowProps) {
  const place = useGlidingPlace(top)

  return (
    <Animated.View style={[style, { transform: [{ translateY: place }] }]}>
      {children}
    </Animated.View>
  )
}

export function RankedRowPress({ style, children }: RankedRowPressProps) {
  const { isShown, spokenRow, onPress } = useRankedRow()

  return (
    <Pressable
      accessibilityLabel={spokenRow}
      accessibilityRole="button"
      aria-selected={isShown}
      aria-pressed={isShown}
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  )
}

// The amount of the row, written smaller when it would take too much room.
export function RankedRowAmount({ style }: { style: StyleProp<TextStyle> }) {
  const { amount, mostLetters, roomForAmount } = useRankedRow()

  return (
    <ChartAmount mostLetters={mostLetters} room={roomForAmount} style={style}>
      {amount}
    </ChartAmount>
  )
}

export function RankedRowBar({
  row,
  style,
  barStyle,
  zeroStyle,
}: RankedRowBarProps) {
  const design = useDesign()
  const { scale } = useRankedRow()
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
    <View aria-hidden={true} style={style}>
      {row.place != null && row.amount != 0 && (
        <View style={[barStyle, barLook]} testID={`bar-${row.name}`} />
      )}

      <View style={[zeroStyle, { start: writePercent(zeroPlace) }]} />
    </View>
  )
}

function writePercent(share: number): `${number}%` {
  return `${share * 100}%`
}
