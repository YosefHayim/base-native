import { StyleSheet, View } from 'react-native'

import { drawInsideRing } from '../design/inside-ring'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { ChartAmount } from './chart-details'
import {
  type HundredSquaresProps,
  type HundredSquaresState,
  PartPress,
  PartSwatch,
  SquaresGrid,
  useHundredSquares,
  usePartRow,
} from './hundred-squares-parts'
import type { CountedPart } from './hundred-squares-rules'

export type { SquaresPart } from './hundred-squares-rules'
export type { HundredSquaresWords } from './hundred-squares-words'

// The name keeps its room, and longer amounts are written smaller.
const WIDEST_AMOUNTS = 0.5
const GAP_BESIDE_GRID = 32
const SQUARE_GAP = 4
const SWATCH_SIDE = 14
const WIDEST_GRID = 342
const GRID_BESIDE_NAMES = 240
const NARROWEST_ROW = 480
const ROW_INSET = 10

export function HundredSquares(settings: HundredSquaresProps) {
  const { label, style, entrance } = settings
  const styles = useStyles(createStyles)
  const chart = useHundredSquares(settings, {
    widestGrid: WIDEST_GRID,
    gridBesideNames: GRID_BESIDE_NAMES,
    gapBesideGrid: GAP_BESIDE_GRID,
    narrowestRow: NARROWEST_ROW,
  })
  const { isWide } = chart

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View
        accessibilityLabel={label}
        onLayout={chart.measureWidth}
        role="group"
        style={[styles.chart, isWide && styles.wideChart]}
      >
        <View style={[styles.gridColumn, isWide && styles.gridBesideNames]}>
          <SquaresGrid
            chart={chart}
            mirroredStyle={styles.mirrored}
            squareGap={SQUARE_GAP}
            style={styles.grid}
          />

          <Text style={styles.quiet}>{chart.caption}</Text>
        </View>

        {chart.parts.length > 0 && (
          <View style={[styles.names, isWide && styles.namesBesideGrid]}>
            {chart.parts.map(function showPart(part, place) {
              return (
                <PartRow
                  chart={chart}
                  key={part.name}
                  part={part}
                  place={place}
                />
              )
            })}
          </View>
        )}
      </View>
    </Entrance>
  )
}

// The sign and name of a part, then its share and its amount.
function PartRow({
  chart,
  part,
  place,
}: {
  chart: HundredSquaresState
  part: CountedPart
  place: number
}) {
  const styles = useStyles(createStyles)
  const row = usePartRow(chart, part)

  return (
    <PartPress
      chart={chart}
      part={part}
      row={row}
      style={[styles.row, row.isShown && styles.shownRow]}
    >
      <View style={styles.swatch}>
        {row.isPartOfWhole && (
          <PartSwatch part={part} place={place} side={SWATCH_SIDE} />
        )}
      </View>

      <View style={styles.nameColumn}>
        <Text numberOfLines={2} style={styles.name}>
          {part.name}
        </Text>
        {row.note != '' && <Text style={styles.quiet}>{row.note}</Text>}
      </View>

      <View style={styles.numbers}>
        <Text style={styles.share}>{row.writtenShare}</Text>

        {row.hasAmount && (
          <ChartAmount
            mostLetters={chart.mostLetters}
            room={chart.widthOfNames * WIDEST_AMOUNTS}
            style={styles.amount}
          >
            {row.amount}
          </ChartAmount>
        )}
      </View>
    </PartPress>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
