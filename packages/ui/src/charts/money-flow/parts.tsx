import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import { Path } from 'react-native-svg'
import { useLocale } from '../../design/locale'
import { useDesign } from '../../design/touchmade'
import { mixAmounts, useGlide } from '../../hooks/use-glide'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { MISSING_AMOUNT } from '../chart/amounts'
import { countMostLetters } from '../chart/details'
import type { FormatValue } from '../chart/reading'
import { writeExactShare } from '../chart/share'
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
  writeBandPath,
} from './bands'
import { englishWords, type MoneyFlowWords } from './words'

export interface MoneyFlowProps {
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

export function useMoneyFlow(settings: MoneyFlowProps) {
  const {
    sources,
    uses,
    onPartPress,
    formatValue = String,
    mostBands = 7,
  } = settings
  const words = useWords('moneyFlow', englishWords, settings.words)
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
  const height = readFlowHeight(flow)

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

  // There is nothing to draw until money came in or went out.
  let readEntry = shownEntry

  if (total == 0) {
    readEntry = null
  }

  return {
    words,
    isRightToLeft,
    width,
    height,
    shownEntry: readEntry,
    bandsIn: placeBands(entriesIn, { total, height }),
    bandsOut: placeBands(entriesOut, { total, height }),
    mostLetters: countMostLetters(entries.map(writeAmount)),
    writtenIn: formatValue(flow.moneyIn),
    writtenOut: formatValue(flow.moneyOut),
    measureWidth,
    writeAmount,
    writeShare,
    pickNote,
    pickMeaning,
    chooseEntry,
  }
}

export type MoneyFlowState = ReturnType<typeof useMoneyFlow>

// The colours and lines of the bands, which the component's file chooses.
export interface BandLooks {
  inColor: string
  outColor: string
  middleWidth: number
  edgeWidth: number
  strength: number
  // Money that is missing or left over.
  balanceStrength: number
  chosenExtraStrength: number
  lineStrength: number
}

const NUMBERS_OF_BAND = 3

export function FlowBands({
  side,
  bands,
  nameWidth,
  chosenKey,
  width,
  looks,
}: {
  side: FlowSide
  bands: readonly PlacedBand[]
  nameWidth: number
  chosenKey: string
  width: number
  looks: BandLooks
}) {
  const design = useDesign()
  const target = bands.flatMap(function listNumbers(band) {
    return [band.top, band.thickness, band.middleTop]
  })
  const shownNumbers = useGlide({ start: target, target, mix: mixAmounts })

  let edgeLeft = nameWidth
  let nameEdge = nameWidth + looks.edgeWidth
  let middleEdge = (width - looks.middleWidth) / 2
  let sideColor = looks.inColor

  if (side == 'out') {
    edgeLeft = width - nameWidth - looks.edgeWidth
    nameEdge = edgeLeft
    middleEdge = (width + looks.middleWidth) / 2
    sideColor = looks.outColor
  }

  return bands.map(function drawBand({ entry }, index) {
    const firstNumber = index * NUMBERS_OF_BAND
    const top = shownNumbers[firstNumber] ?? 0
    const thickness = shownNumbers[firstNumber + 1] ?? 0
    const middleTop = shownNumbers[firstNumber + 2] ?? 0
    const color = entry.color ?? sideColor
    const isBalance = entry.kind == 'balance'
    let strength = looks.strength

    if (isBalance) {
      strength = looks.balanceStrength
    }

    if (entry.key == chosenKey) {
      strength += looks.chosenExtraStrength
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
          strokeOpacity: looks.lineStrength,
          strokeWidth: Math.min(1, thickness / 4),
        })}
      />
    )
  })
}

// The button over one band, with its name and amount.
export function FlowSlotPress({
  flow,
  band,
  chosenKey,
  style,
  children,
}: {
  flow: MoneyFlowState
  band: PlacedBand
  chosenKey: string
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const { entry, slotTop, slotHeight } = band
  const isChosen = entry.key == chosenKey
  const spokenWords = [entry.name, flow.writeAmount(entry)]

  if (entry.kind != 'unknown') {
    spokenWords.push(flow.writeShare(entry))
  }

  spokenWords.push(flow.pickMeaning(entry))

  return (
    <Pressable
      accessibilityLabel={spokenWords.join(', ')}
      accessibilityRole="button"
      aria-selected={isChosen}
      aria-pressed={isChosen}
      onPress={function chooseEntry() {
        flow.chooseEntry(entry)
      }}
      style={[style, { top: slotTop, height: slotHeight }]}
    >
      {children}
    </Pressable>
  )
}
