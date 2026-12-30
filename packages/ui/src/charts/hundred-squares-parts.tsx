import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import Svg from 'react-native-svg'

import { useLocale } from '../design/locale'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import type { EntrancePreset } from '../motion/entrance'
import { MISSING_AMOUNT, writeKnownAmount } from './chart-amounts'
import { countMostLetters } from './chart-details'
import type { FormatValue } from './chart-reading'
import { writeExactShare } from './chart-share'
import { SquareMark } from './hundred-squares-mark'
import {
  type CountedPart,
  countParts,
  findPartOfSquare,
  findSquareAt,
  SQUARE_COUNT,
  SQUARES_IN_ROW,
  type SquaresPart,
} from './hundred-squares-rules'
import { englishWords, type HundredSquaresWords } from './hundred-squares-words'
import { ScatterTouchArea } from './scatter-chart-touch'

export interface HundredSquaresProps {
  label: string
  parts: readonly SquaresPart[]
  // The name of the part that stands out. Null shows all of them alike.
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (partName: string | null) => void
  formatValue?: FormatValue
  // The smallest ones above this number become one part.
  mostParts?: number
  words?: Partial<HundredSquaresWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The sizes of the drawing, which the component's file chooses.
export interface SquaresMeasures {
  widestGrid: number
  gridBesideNames: number
  gapBesideGrid: number
  // From this width on the names stand beside the grid.
  narrowestRow: number
}

export function useHundredSquares(
  settings: HundredSquaresProps,
  measures: SquaresMeasures,
) {
  const {
    label,
    parts,
    value,
    defaultValue = null,
    onValueChange,
    formatValue = String,
    mostParts = 5,
  } = settings
  const words = useWords('hundredSquares', englishWords, settings.words)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const [chosenName, changeChosenName] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [touchedName, setTouchedName] = useState<string | null>(null)

  const countedParts = countParts({
    parts,
    mostParts,
    writeOthers: words.others,
  })

  const shownName = touchedName ?? chosenName
  const isWide = width >= measures.narrowestRow
  let side = Math.min(width, measures.widestGrid)
  let widthOfNames = width

  if (isWide) {
    side = measures.gridBesideNames
    widthOfNames = width - measures.gridBesideNames - measures.gapBesideGrid
  }

  function writeAmount({ amount }: CountedPart) {
    return writeKnownAmount(amount, formatValue)
  }

  const mostLetters = countMostLetters(countedParts.map(writeAmount))

  const hasSquares = countedParts.some(function hasSquare({ squares }) {
    return squares > 0
  })

  const spokenParts = countedParts.map(function writePart({ name, squares }) {
    return `${name} ${words.squares(squares)}`
  })

  const squaresName = countedParts.map(function writeCount({ name, squares }) {
    return `${name} ${squares}`
  })

  let caption = words.eachSquare
  let spokenChart = `${label}: ${spokenParts.join(', ')}`

  if (hasSquares == false) {
    caption = words.empty
    spokenChart = `${label}: ${words.empty}`
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function touchSquare(place: { x: number; y: number }) {
    const square = findSquareAt(place, side)
    const touchedPart = findPartOfSquare(countedParts, square)

    setTouchedName(touchedPart?.name ?? null)
  }

  function stopTouching() {
    setTouchedName(null)
  }

  // A second press on the same part lets it go.
  function pressPart(partName: string) {
    let nextName: string | null = partName

    if (chosenName == partName) {
      nextName = null
    }

    changeChosenName(nextName)
  }

  return {
    words,
    parts: countedParts,
    isRightToLeft,
    isMeasured: width > 0,
    isWide,
    side,
    widthOfNames,
    shownName,
    caption,
    spokenChart,
    drawingName: squaresName.join(', '),
    mostLetters,
    writeAmount,
    measureWidth,
    touchSquare,
    stopTouching,
    pressPart,
  }
}

export type HundredSquaresState = ReturnType<typeof useHundredSquares>

// The hundred squares, and the area over them that takes a finger.
export function SquaresGrid({
  chart,
  style,
  mirroredStyle,
  squareGap,
}: {
  chart: HundredSquaresState
  style: StyleProp<ViewStyle>
  mirroredStyle: StyleProp<ViewStyle>
  squareGap: number
}) {
  return (
    <View accessibilityLabel={chart.spokenChart} accessible={true} role="img">
      <View style={style}>
        {chart.isMeasured && (
          <View style={chart.isRightToLeft && mirroredStyle}>
            <CrossFade name={chart.drawingName}>
              <Squares chart={chart} squareGap={squareGap} />
            </CrossFade>
          </View>
        )}

        <ScatterTouchArea
          isRightToLeft={chart.isRightToLeft}
          onLeave={chart.stopTouching}
          onTouch={chart.touchSquare}
          plotWidth={chart.side}
        />
      </View>
    </View>
  )
}

function Squares({
  chart,
  squareGap,
}: {
  chart: HundredSquaresState
  squareGap: number
}) {
  const { parts, side, shownName } = chart
  const squareSide = (side - squareGap * (SQUARES_IN_ROW - 1)) / SQUARES_IN_ROW

  // A part without a square can't stand out, so the others don't step back.
  const hasShownSquares = parts.some(function isShown({ name, squares }) {
    return name == shownName && squares > 0
  })

  const squares = Array.from({ length: SQUARE_COUNT }).keys()

  return (
    <Svg height={side} width={side}>
      {Array.from(squares, function drawSquare(square) {
        const part = findPartOfSquare(parts, square)
        const column = square % SQUARES_IN_ROW
        const row = Math.floor(square / SQUARES_IN_ROW)
        const isBehind = hasShownSquares && part?.name != shownName
        let place: number | null = null

        if (part != null) {
          place = parts.indexOf(part)
        }

        return (
          <SquareMark
            color={part?.color}
            isBehind={isBehind}
            key={square}
            place={place}
            side={squareSide}
            x={column * (squareSide + squareGap)}
            y={row * (squareSide + squareGap)}
          />
        )
      })}
    </Svg>
  )
}

// What the row of one part writes, shows and says.
export function usePartRow(chart: HundredSquaresState, part: CountedPart) {
  const locale = useLocale()
  const { words } = chart
  const amount = chart.writeAmount(part)
  const spokenWords = [part.name, amount]
  const isPartOfWhole = part.share != null
  const isTooSmall = isPartOfWhole && part.amount > 0 && part.squares == 0
  let writtenShare = MISSING_AMOUNT
  let note = part.joinedNames.join(', ')

  if (part.share != null) {
    writtenShare = writeExactShare(part.share, locale)
    spokenWords.push(writtenShare, words.squares(part.squares))
  }

  if (isTooSmall) {
    note = words.tooSmall
  }

  if (isPartOfWhole == false && part.amount < 0) {
    note = words.belowZero
  }

  if (note != '') {
    spokenWords.push(note)
  }

  return {
    amount,
    // Without a number, one dash says enough.
    hasAmount: amount != MISSING_AMOUNT,
    isPartOfWhole,
    writtenShare,
    note,
    spokenWords: spokenWords.join(', '),
    isShown: part.name == chart.shownName,
  }
}

export function PartPress({
  chart,
  part,
  row,
  style,
  children,
}: {
  chart: HundredSquaresState
  part: CountedPart
  row: { spokenWords: string; isShown: boolean }
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <Pressable
      accessibilityLabel={row.spokenWords}
      accessibilityRole="button"
      aria-selected={row.isShown}
      aria-pressed={row.isShown}
      onPress={function pressPart() {
        chart.pressPart(part.name)
      }}
      style={style}
    >
      {children}
    </Pressable>
  )
}

// The mark of one part, drawn alone beside its name.
export function PartSwatch({
  part,
  place,
  side,
}: {
  part: CountedPart
  place: number
  side: number
}) {
  return (
    <Svg height={side} width={side}>
      <SquareMark
        color={part.color}
        isBehind={false}
        place={place}
        side={side}
        x={0}
        y={0}
      />
    </Svg>
  )
}
