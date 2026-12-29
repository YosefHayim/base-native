import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { useLocale } from '../design/locale'
import { Text } from '../design/text'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MISSING_AMOUNT, writeKnownAmount } from './chart-amounts'
import { ChartAmount, countMostLetters } from './chart-details'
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
import { ScatterTouchArea } from './scatter-chart-touch'

export type { SquaresPart } from './hundred-squares-rules'

export interface HundredSquaresWords {
  eachSquare: string
  tooSmall: string
  belowZero: string
  empty: string
  others: (count: number) => string
  // Only heard, with a screen reader.
  squares: (count: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    hundredSquares: HundredSquaresWords
  }
}

interface HundredSquaresProps {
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

interface SquaresProps {
  parts: readonly CountedPart[]
  side: number
  shownName: string | null
}

interface PartRowProps {
  part: CountedPart
  place: number
  isShown: boolean
  words: HundredSquaresWords
  amount: string
  roomForAmount: number
  mostLetters: number
  onPress: () => void
}

const englishWords = {
  eachSquare: 'Each square is 1%',
  tooSmall: 'Too small for a square',
  belowZero: 'Below zero, so not part of the whole',
  empty: 'Nothing to share yet',
  others(count: number) {
    return `${count} others`
  },
  // Only heard, with a screen reader.
  squares(count: number) {
    if (count == 1) {
      return '1 square'
    }

    return `${count} squares`
  },
}

export function HundredSquares({
  label,
  parts,
  value,
  defaultValue = null,
  onValueChange,
  formatValue = String,
  mostParts = 5,
  words: ownWords,
  style,
  entrance,
}: HundredSquaresProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('hundredSquares', englishWords, ownWords)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const [storedName, setStoredName] = useState(defaultValue)
  const [touchedName, setTouchedName] = useState<string | null>(null)

  const countedParts = countParts({
    parts,
    mostParts,
    writeOthers: words.others,
  })
  let chosenName = storedName

  if (value !== undefined) {
    chosenName = value
  }

  const shownName = touchedName ?? chosenName
  const isWide = width >= NARROWEST_ROW
  let side = Math.min(width, WIDEST_GRID)
  let widthOfNames = width

  if (isWide) {
    side = GRID_BESIDE_NAMES
    widthOfNames = width - GRID_BESIDE_NAMES - GAP_BESIDE_GRID
  }

  const mostLetters = countMostLetters(countedParts.map(writeAmount))

  function writeAmount({ amount }: CountedPart) {
    return writeKnownAmount(amount, formatValue)
  }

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

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <View
        accessibilityLabel={label}
        onLayout={measureWidth}
        role="group"
        style={[looks.chart, isWide && looks.wideChart]}
      >
        <View style={[looks.gridColumn, isWide && looks.gridBesideNames]}>
          <View accessibilityLabel={spokenChart} accessible={true} role="img">
            <View style={looks.grid}>
              {width > 0 && (
                <View style={isRightToLeft && looks.mirrored}>
                  <CrossFade name={squaresName.join(', ')}>
                    <Squares
                      parts={countedParts}
                      shownName={shownName}
                      side={side}
                    />
                  </CrossFade>
                </View>
              )}

              <ScatterTouchArea
                isRightToLeft={isRightToLeft}
                onLeave={stopTouching}
                onTouch={touchSquare}
                plotWidth={side}
              />
            </View>
          </View>

          <Text style={looks.quiet}>{caption}</Text>
        </View>

        {countedParts.length > 0 && (
          <View style={[looks.names, isWide && looks.namesBesideGrid]}>
            {countedParts.map(function showPart(part, place) {
              function pressPart() {
                let nextName: string | null = part.name

                if (chosenName == part.name) {
                  nextName = null
                }

                setStoredName(nextName)
                onValueChange?.(nextName)
              }

              return (
                <PartRow
                  amount={writeAmount(part)}
                  isShown={part.name == shownName}
                  key={part.name}
                  mostLetters={mostLetters}
                  onPress={pressPart}
                  part={part}
                  place={place}
                  roomForAmount={widthOfNames * WIDEST_AMOUNTS}
                  words={words}
                />
              )
            })}
          </View>
        )}
      </View>
    </Entrance>
  )
}

function Squares({ parts, side, shownName }: SquaresProps) {
  const squareSide = (side - SQUARE_GAP * (SQUARES_IN_ROW - 1)) / SQUARES_IN_ROW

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
            x={column * (squareSide + SQUARE_GAP)}
            y={row * (squareSide + SQUARE_GAP)}
          />
        )
      })}
    </Svg>
  )
}

function PartRow({
  part,
  place,
  isShown,
  words,
  amount,
  roomForAmount,
  mostLetters,
  onPress,
}: PartRowProps) {
  const looks = useLooks(describeLooks)
  const locale = useLocale()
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

  return (
    <Pressable
      accessibilityLabel={spokenWords.join(', ')}
      accessibilityRole="button"
      accessibilityState={{ selected: isShown }}
      aria-pressed={isShown}
      onPress={onPress}
      style={[looks.row, isShown && looks.shownRow]}
    >
      <View style={looks.swatch}>
        {isPartOfWhole && (
          <Svg height={SWATCH_SIDE} width={SWATCH_SIDE}>
            <SquareMark
              color={part.color}
              isBehind={false}
              place={place}
              side={SWATCH_SIDE}
              x={0}
              y={0}
            />
          </Svg>
        )}
      </View>

      <View style={looks.nameColumn}>
        <Text numberOfLines={2} style={looks.name}>
          {part.name}
        </Text>
        {note != '' && <Text style={looks.quiet}>{note}</Text>}
      </View>

      <View style={looks.numbers}>
        <Text style={looks.share}>{writtenShare}</Text>

        {/* Without a number, one dash says enough. */}
        {amount != MISSING_AMOUNT && (
          <ChartAmount
            mostLetters={mostLetters}
            room={roomForAmount}
            style={looks.amount}
          >
            {amount}
          </ChartAmount>
        )}
      </View>
    </Pressable>
  )
}

// The name keeps its room, and longer amounts are written smaller.
const WIDEST_AMOUNTS = 0.5
const GAP_BESIDE_GRID = 32
const SQUARE_GAP = 4
const SWATCH_SIDE = 14
const WIDEST_GRID = 342
const GRID_BESIDE_NAMES = 240
const NARROWEST_ROW = 480
const ROW_INSET = 10

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
    },
    chart: {
      gap: 16,
    },
    wideChart: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: GAP_BESIDE_GRID,
    },
    gridColumn: {
      width: '100%',
      maxWidth: WIDEST_GRID,
      gap: 8,
    },
    gridBesideNames: {
      width: GRID_BESIDE_NAMES,
    },
    grid: {
      width: '100%',
      aspectRatio: 1,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    names: {
      marginHorizontal: -ROW_INSET,
    },
    namesBesideGrid: {
      flex: 1,
      minWidth: 0,
    },
    row: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 5,
      paddingHorizontal: ROW_INSET,
      borderRadius: design.radiusMedium,
      ...drawInsideRing(design.radiusMedium, 0),
    },
    shownRow: {
      backgroundColor: design.secondary,
    },
    swatch: {
      width: SWATCH_SIDE,
      height: SWATCH_SIDE,
    },
    nameColumn: {
      flex: 1,
      minWidth: 0,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: 19,
    },
    numbers: {
      alignItems: 'flex-end',
    },
    share: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 19,
    },
    amount: {
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 16,
    },
  })

  return looks
}

prepareLooks(describeLooks)
