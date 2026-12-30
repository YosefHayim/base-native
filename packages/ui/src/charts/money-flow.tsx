import { StyleSheet, View } from 'react-native'
import Svg, { Rect } from 'react-native-svg'

import { drawInsideRing } from '../design/inside-ring'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  ChartAmount,
  ChartDetails,
  ChartEmpty,
  countMostLetters,
} from './chart-details'
import {
  type FlowEntry,
  type FlowSide,
  type PlacedBand,
  WHOLE_THICKNESS,
} from './money-flow-bands'
import {
  FlowBands,
  FlowSlotPress,
  type MoneyFlowProps,
  type MoneyFlowState,
  useMoneyFlow,
} from './money-flow-parts'

export type { FlowPart, FlowSide } from './money-flow-bands'
export type { MoneyFlowWords } from './money-flow-words'

const TOTAL_GAP = 12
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

export function MoneyFlow(settings: MoneyFlowProps) {
  const { label, style, entrance } = settings
  const styles = useStyles(createStyles)
  const flow = useMoneyFlow(settings)
  const { words, width, height, shownEntry } = flow

  if (shownEntry == null) {
    return (
      <Entrance preset={entrance} style={[styles.frame, style]}>
        <View accessibilityLabel={label} role="group">
          <ChartEmpty>{words.empty}</ChartEmpty>
        </View>
      </Entrance>
    )
  }

  const nameWidth = readNameWidth(flow.mostLetters, width)

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <Totals flow={flow} />

      <View
        accessibilityLabel={label}
        onLayout={flow.measureWidth}
        role="group"
        style={{ height }}
      >
        {width > 0 && (
          <Drawing
            chosenKey={shownEntry.key}
            flow={flow}
            nameWidth={nameWidth}
          />
        )}

        <Names
          bands={flow.bandsIn}
          chosenKey={shownEntry.key}
          flow={flow}
          nameWidth={nameWidth}
          side="in"
        />
        <Names
          bands={flow.bandsOut}
          chosenKey={shownEntry.key}
          flow={flow}
          nameWidth={nameWidth}
          side="out"
        />
      </View>

      <Details entry={shownEntry} flow={flow} />
    </Entrance>
  )
}

// What came in on one side, what went out on the other.
function Totals({ flow }: { flow: MoneyFlowState }) {
  const styles = useStyles(createStyles)
  const { words, width, writtenIn, writtenOut } = flow
  const room = (width - TOTAL_GAP) / 2
  const mostLetters = countMostLetters([writtenIn, writtenOut])

  return (
    <View style={styles.totals}>
      <View style={styles.total}>
        <Text style={styles.totalLabel}>{words.moneyIn}</Text>
        <ChartAmount
          mostLetters={mostLetters}
          room={room}
          style={styles.totalAmount}
        >
          {writtenIn}
        </ChartAmount>
      </View>

      <View style={[styles.total, styles.totalOut]}>
        <Text style={styles.totalLabel}>{words.moneyOut}</Text>
        <ChartAmount
          mostLetters={mostLetters}
          room={room}
          style={styles.totalAmount}
        >
          {writtenOut}
        </ChartAmount>
      </View>
    </View>
  )
}

interface DrawingProps {
  flow: MoneyFlowState
  nameWidth: number
  chosenKey: string
}

// The bands of both sides, and the whole that stands between them.
function Drawing({ flow, nameWidth, chosenKey }: DrawingProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { width, height } = flow
  const looks = {
    inColor: design.primaryInk,
    outColor: design.mutedForeground,
    middleWidth: MIDDLE_WIDTH,
    edgeWidth: EDGE_WIDTH,
    strength: BAND_STRENGTH,
    balanceStrength: BALANCE_STRENGTH,
    chosenExtraStrength: CHOSEN_EXTRA_STRENGTH,
    lineStrength: BAND_LINE_STRENGTH,
  }

  return (
    <View
      aria-hidden={true}
      style={[styles.drawing, flow.isRightToLeft && styles.mirrored]}
    >
      <Svg height={height} width={width}>
        <FlowBands
          bands={flow.bandsIn}
          chosenKey={chosenKey}
          looks={looks}
          nameWidth={nameWidth}
          side="in"
          width={width}
        />
        <FlowBands
          bands={flow.bandsOut}
          chosenKey={chosenKey}
          looks={looks}
          nameWidth={nameWidth}
          side="out"
          width={width}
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
  )
}

interface NamesProps extends DrawingProps {
  side: FlowSide
  bands: readonly PlacedBand[]
}

// The name and amount at the outer end of every band.
function Names({ side, bands, flow, nameWidth, chosenKey }: NamesProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isOut = side == 'out'

  return bands.map(function showName(band) {
    const { entry, thickness } = band
    const isChosen = entry.key == chosenKey
    let edgeColor = design.primaryInk

    if (isOut) {
      edgeColor = design.mutedForeground
    }

    const edgeLook = {
      height: thickness,
      backgroundColor: entry.color ?? edgeColor,
    }

    return (
      <FlowSlotPress
        band={band}
        chosenKey={chosenKey}
        flow={flow}
        key={entry.key}
        style={[styles.slot, isOut && styles.slotOut]}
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
            mostLetters={flow.mostLetters}
            room={nameWidth - NAME_GAP}
            style={styles.amount}
          >
            {flow.writeAmount(entry)}
          </ChartAmount>
        </View>

        {entry.kind != 'unknown' && <View style={[styles.edge, edgeLook]} />}
      </FlowSlotPress>
    )
  })
}

// The chosen band in words, below the drawing.
function Details({ entry, flow }: { entry: FlowEntry; flow: MoneyFlowState }) {
  return (
    <ChartDetails
      figures={[
        { figure: flow.writeAmount(entry), label: flow.pickMeaning(entry) },
        { figure: flow.writeShare(entry), label: flow.words.ofEverything },
      ]}
      name={entry.name}
      note={flow.pickNote(entry)}
    />
  )
}

// As wide as the longest amount, because a number that is cut off is wrong.
function readNameWidth(mostLetters: number, width: number): number {
  const wantedWidth = mostLetters * DIGIT_WIDTH + NAME_GAP
  // In a wide chart the names stay close to their bands.
  const narrowest = Math.min(MOST_ROOM_FOR_NAMES, width * NARROWEST_NAMES)
  const widest = width * WIDEST_NAMES

  return Math.min(widest, Math.max(narrowest, wantedWidth))
}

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
