import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { useLocale } from '../design/locale'
import { mixAmounts, useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { MISSING_AMOUNT } from './chart-amounts'
import {
  ChartAmount,
  ChartDetails,
  ChartEmpty,
  countMostLetters,
} from './chart-details'
import type { FormatValue } from './chart-reading'
import { writeExactShare } from './chart-share'
import {
  describeFlow,
  type FlowEntry,
  type FlowPart,
  type FlowSide,
  type PlacedBand,
  pickFirstEntry,
  placeBands,
  readFlowHeight,
  readShareOfWhole,
  WHOLE_THICKNESS,
  writeBandPath,
} from './money-flow-bands'

export type { FlowPart, FlowSide } from './money-flow-bands'

export interface MoneyFlowWords {
  moneyIn: string
  moneyOut: string
  leftOver: string
  missing: string
  ofEverything: string
  // Beside the amounts that are left over and missing.
  moreIn: string
  moreOut: string
  empty: string
  // Under a cost below zero, which is money that came back.
  cameBack: string
  // Under income below zero.
  wentBack: string
  others: (count: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    moneyFlow: MoneyFlowWords
  }
}

interface MoneyFlowProps {
  label: string
  // Where the money comes from.
  sources: readonly FlowPart[]
  // Where it goes.
  uses: readonly FlowPart[]
  onPartPress?: (name: string, side: FlowSide) => void
  formatValue?: FormatValue
  // The smallest ones above this number become one band.
  mostBands?: number
  words?: Partial<MoneyFlowWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FlowSideProps {
  side: FlowSide
  bands: readonly PlacedBand[]
  nameWidth: number
  chosenKey: string
}

interface FlowDrawingProps extends FlowSideProps {
  width: number
}

interface FlowNamesProps extends FlowSideProps {
  mostLetters: number
  writeAmount: (entry: FlowEntry) => string
  writeShare: (entry: FlowEntry) => string
  writeMeaning: (entry: FlowEntry) => string
  onChoose: (entry: FlowEntry) => void
}

const englishWords = {
  moneyIn: 'Money in',
  moneyOut: 'Money out',
  leftOver: 'Left over',
  missing: 'Missing',
  ofEverything: 'of everything',
  // Beside the amounts that are left over and missing.
  moreIn: 'more in than out',
  moreOut: 'more out than in',
  empty: 'No money in or out yet',
  // Under a cost below zero, which is money that came back.
  cameBack: 'This cost is below zero, so it counts as money in',
  // Under income below zero.
  wentBack: 'This income is below zero, so it counts as money out',
  others(count: number) {
    return `${count} others`
  },
}

export function MoneyFlow({
  label,
  sources,
  uses,
  onPartPress,
  formatValue = String,
  mostBands = 7,
  words: passedWords,
  style,
  entrance,
}: MoneyFlowProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useWords('moneyFlow', englishWords, passedWords)
  const locale = useLocale()
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const [chosenKey, setChosenKey] = useState<string | null>(null)

  const flow = describeFlow({ sources, uses, mostBands, names: words })
  const { entriesIn, entriesOut, total } = flow
  const entries = [...entriesIn, ...entriesOut]

  const chosenEntry = entries.find(function isChosen({ key }) {
    return key == chosenKey
  })

  const shownEntry = chosenEntry ?? pickFirstEntry(flow)

  if (total == 0 || shownEntry == null) {
    return (
      <Entrance preset={entrance} style={[styles.frame, style]}>
        <View accessibilityLabel={label} role="group">
          <ChartEmpty>{words.empty}</ChartEmpty>
        </View>
      </Entrance>
    )
  }

  const height = readFlowHeight(flow)
  const bandsIn = placeBands(entriesIn, { total, height })
  const bandsOut = placeBands(entriesOut, { total, height })
  const mostLetters = countMostLetters(entries.map(writeAmount))
  const nameWidth = readNameWidth(mostLetters, width)
  const writtenIn = formatValue(flow.moneyIn)
  const writtenOut = formatValue(flow.moneyOut)
  const totalPlace = {
    room: (width - TOTAL_GAP) / 2,
    mostLetters: countMostLetters([writtenIn, writtenOut]),
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function writeAmount({ kind, amount }: FlowEntry): string {
    if (kind == 'unknown') {
      return MISSING_AMOUNT
    }

    return formatValue(amount)
  }

  function writeShare({ kind, amount }: FlowEntry): string {
    if (kind == 'unknown') {
      return MISSING_AMOUNT
    }

    return writeExactShare(readShareOfWhole(amount, total), locale)
  }

  function chooseEntry(entry: FlowEntry) {
    setChosenKey(entry.key)
    onPartPress?.(entry.name, entry.side)
  }

  function pickNote({ kind, side, joinedNames }: FlowEntry) {
    if (kind == 'joined') {
      return joinedNames.join(', ')
    }

    if (kind == 'turned' && side == 'in') {
      return words.cameBack
    }

    if (kind == 'turned') {
      return words.wentBack
    }

    return undefined
  }

  // Money that is left over is drawn on the side of the costs, but nobody spent
  // it.
  function pickMeaning({ kind, side }: FlowEntry): string {
    if (kind == 'balance' && side == 'out') {
      return words.moreIn
    }

    if (kind == 'balance') {
      return words.moreOut
    }

    if (side == 'out') {
      return words.moneyOut
    }

    return words.moneyIn
  }

  const bandParts = { nameWidth, chosenKey: shownEntry.key }
  const nameParts = {
    ...bandParts,
    mostLetters,
    writeAmount,
    writeShare,
    writeMeaning: pickMeaning,
    onChoose: chooseEntry,
  }

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View style={styles.totals}>
        <View style={styles.total}>
          <Text style={styles.totalLabel}>{words.moneyIn}</Text>
          <ChartAmount style={styles.totalAmount} {...totalPlace}>
            {writtenIn}
          </ChartAmount>
        </View>

        <View style={[styles.total, styles.totalOut]}>
          <Text style={styles.totalLabel}>{words.moneyOut}</Text>
          <ChartAmount style={styles.totalAmount} {...totalPlace}>
            {writtenOut}
          </ChartAmount>
        </View>
      </View>

      <View
        accessibilityLabel={label}
        onLayout={measureWidth}
        role="group"
        style={{ height }}
      >
        {width > 0 && (
          <View
            aria-hidden={true}
            style={[styles.drawing, isRightToLeft && styles.mirrored]}
          >
            <Svg height={height} width={width}>
              <FlowBands
                bands={bandsIn}
                side="in"
                width={width}
                {...bandParts}
              />
              <FlowBands
                bands={bandsOut}
                side="out"
                width={width}
                {...bandParts}
              />
              <Rect
                fill={design.foreground}
                height={WHOLE_THICKNESS}
                width={MIDDLE_WIDTH}
                x={(width - MIDDLE_WIDTH) / 2}
                y={(height - WHOLE_THICKNESS) / 2}
              />
            </Svg>
          </View>
        )}

        <FlowNames bands={bandsIn} side="in" {...nameParts} />
        <FlowNames bands={bandsOut} side="out" {...nameParts} />
      </View>

      <ChartDetails
        figures={[
          {
            figure: writeAmount(shownEntry),
            label: pickMeaning(shownEntry),
          },
          { figure: writeShare(shownEntry), label: words.ofEverything },
        ]}
        name={shownEntry.name}
        note={pickNote(shownEntry)}
      />
    </Entrance>
  )
}

function FlowBands({
  side,
  bands,
  nameWidth,
  chosenKey,
  width,
}: FlowDrawingProps) {
  const design = useDesign()
  const target = bands.flatMap(function listNumbers(band) {
    return [band.top, band.thickness, band.middleTop]
  })
  const shownNumbers = useGlide({ start: target, target, mix: mixAmounts })

  let edgeLeft = nameWidth
  let nameEdge = nameWidth + EDGE_WIDTH
  let middleEdge = (width - MIDDLE_WIDTH) / 2
  let sideColor = design.primaryInk

  if (side == 'out') {
    edgeLeft = width - nameWidth - EDGE_WIDTH
    nameEdge = edgeLeft
    middleEdge = (width + MIDDLE_WIDTH) / 2
    sideColor = design.mutedForeground
  }

  return bands.map(function drawBand({ entry }, index) {
    const firstNumber = index * NUMBERS_OF_BAND
    const top = shownNumbers[firstNumber] ?? 0
    const thickness = shownNumbers[firstNumber + 1] ?? 0
    const middleTop = shownNumbers[firstNumber + 2] ?? 0
    const color = entry.color ?? sideColor
    const isBalance = entry.kind == 'balance'
    let strength = BAND_STRENGTH

    if (isBalance) {
      strength = BALANCE_STRENGTH
    }

    if (entry.key == chosenKey) {
      strength += CHOSEN_EXTRA_STRENGTH
    }

    const path = writeBandPath({
      nameEdge,
      middleEdge,
      top,
      middleTop,
      thickness,
    })

    return (
      <Path
        d={path}
        fill={color}
        fillOpacity={strength}
        key={entry.key}
        // Money that is missing or left over has a dashed outline, so nobody
        // takes it for a real amount.
        {...(isBalance && {
          stroke: color,
          strokeDasharray: '4 3',
          strokeWidth: 1,
        })}
        {...(isBalance == false && {
          stroke: design.background,
          strokeOpacity: BAND_LINE_STRENGTH,
          strokeWidth: Math.min(1, thickness / 4),
        })}
      />
    )
  })
}

function FlowNames({
  side,
  bands,
  nameWidth,
  chosenKey,
  mostLetters,
  writeAmount,
  writeShare,
  writeMeaning,
  onChoose,
}: FlowNamesProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isOut = side == 'out'

  return bands.map(function showName(band) {
    const { entry, slotTop, slotHeight, thickness } = band
    const isChosen = entry.key == chosenKey
    const amount = writeAmount(entry)
    const isKnown = entry.kind != 'unknown'
    const spokenWords = [entry.name, amount]

    if (isKnown) {
      spokenWords.push(writeShare(entry))
    }

    spokenWords.push(writeMeaning(entry))

    let edgeColor = design.primaryInk

    if (isOut) {
      edgeColor = design.mutedForeground
    }

    const edgeLook = {
      height: thickness,
      backgroundColor: entry.color ?? edgeColor,
    }

    function chooseEntry() {
      onChoose(entry)
    }

    return (
      <Pressable
        accessibilityLabel={spokenWords.join(', ')}
        accessibilityRole="button"
        aria-selected={isChosen}
        aria-pressed={isChosen}
        key={entry.key}
        onPress={chooseEntry}
        style={[
          styles.slot,
          isOut && styles.slotOut,
          { top: slotTop, height: slotHeight },
        ]}
      >
        <View
          style={[styles.words, isOut && styles.wordsOut, { width: nameWidth }]}
        >
          <Text
            numberOfLines={1}
            style={[styles.name, isChosen && styles.chosenName]}
          >
            {entry.name}
          </Text>
          <ChartAmount
            mostLetters={mostLetters}
            room={nameWidth - NAME_GAP}
            style={styles.amount}
          >
            {amount}
          </ChartAmount>
        </View>

        {isKnown && <View style={[styles.edge, edgeLook]} />}
      </Pressable>
    )
  })
}

// As wide as the longest amount, because a number that is cut off is wrong.
function readNameWidth(mostLetters: number, width: number): number {
  const wantedWidth = mostLetters * DIGIT_WIDTH + NAME_GAP
  // In a wide chart the names stay close to their bands.
  const narrowest = Math.min(MOST_ROOM_FOR_NAMES, width * NARROWEST_NAMES)
  const widest = width * WIDEST_NAMES

  return Math.min(widest, Math.max(narrowest, wantedWidth))
}

const TOTAL_GAP = 12
const NUMBERS_OF_BAND = 3
const MIDDLE_WIDTH = 6
const EDGE_WIDTH = 4
const NAME_GAP = 8
const DIGIT_WIDTH = 8.2
const MOST_ROOM_FOR_NAMES = 130
const NARROWEST_NAMES = 0.3
const WIDEST_NAMES = 0.4
const BAND_STRENGTH = 0.22
const BALANCE_STRENGTH = 0.06
const CHOSEN_EXTRA_STRENGTH = 0.28
const BAND_LINE_STRENGTH = 0.9

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 16,
    },
    totals: {
      flexDirection: 'row',
      gap: TOTAL_GAP,
    },
    total: {
      flex: 1,
      minWidth: 0,
      alignItems: 'flex-start',
    },
    totalOut: {
      alignItems: 'flex-end',
    },
    totalLabel: {
      color: design.mutedForeground,
      fontSize: 12.5,
      lineHeight: 17,
    },
    totalAmount: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    drawing: {
      position: 'absolute',
      top: 0,
      start: 0,
      pointerEvents: 'none',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    slot: {
      position: 'absolute',
      start: 0,
      width: '50%',
      flexDirection: 'row',
      alignItems: 'center',
      ...drawInsideRing(design.radiusMedium, 0),
    },
    slotOut: {
      start: '50%',
      flexDirection: 'row-reverse',
    },
    words: {
      alignItems: 'flex-start',
      paddingEnd: NAME_GAP,
    },
    wordsOut: {
      alignItems: 'flex-end',
      paddingStart: NAME_GAP,
      paddingEnd: 0,
    },
    name: {
      maxWidth: '100%',
      color: design.mutedForeground,
      fontSize: 12.5,
      lineHeight: 17,
    },
    chosenName: {
      color: design.foreground,
      fontWeight: '600',
    },
    amount: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: 13.5,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 19,
    },
    // A band too thin to see still has an edge.
    edge: {
      width: EDGE_WIDTH,
      minHeight: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
