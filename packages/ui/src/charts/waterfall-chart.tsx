import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { ChartAmount } from './chart-details'
import { ChartHeading } from './chart-heading'
import {
  useWaterfallChart,
  useWaterfallWords,
  WaterfallBars,
  type WaterfallChartProps,
  WaterfallReader,
  WaterfallTouch,
} from './waterfall-chart-parts'
import type { WaterfallRowKind } from './waterfall-chart-steps'

export type { WaterfallStart, WaterfallStep } from './waterfall-chart-steps'
export type { WaterfallWords } from './waterfall-chart-words'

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

export function WaterfallChart(settings: WaterfallChartProps) {
  const { label, steps, style, entrance } = settings
  const styles = useStyles(createStyles)
  const words = useWaterfallWords(settings.words)

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      {steps.length == 0 && (
        <View accessibilityLabel={label} role="group" style={styles.empty}>
          <Text style={styles.emptyWords}>{words.empty}</Text>
        </View>
      )}

      {steps.length > 0 && <WaterfallFrame {...settings} />}
    </Entrance>
  )
}

// Three columns: the names, the bars and the amounts.
function WaterfallFrame(settings: WaterfallChartProps) {
  const styles = useStyles(createStyles)
  const chart = useWaterfallChart(settings)
  const { rows, slot } = chart

  return (
    <WaterfallReader chart={chart} style={styles.frame}>
      <ChartHeading
        figures={[chart.figure]}
        mainFigure={chart.balance}
        place={chart.place}
      />

      <View onLayout={chart.measureWidth} style={styles.rows}>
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

        <WaterfallBars
          barHeight={BAR_HEIGHT}
          chart={chart}
          formOfKind={FORM_OF_KIND}
          mirroredStyle={styles.mirrored}
          rowHeight={ROW_HEIGHT}
          style={styles.bars}
        />

        <View style={styles.amounts}>
          {rows.map(function showAmount(row, index) {
            const amountName = `amount-${index}`

            return (
              <View key={amountName} style={[styles.row, styles.amountRow]}>
                <ChartAmount
                  mostLetters={chart.mostLetters}
                  room={chart.width * WIDEST_AMOUNTS}
                  style={[
                    styles.amount,
                    row.kind == 'total' && styles.totalWords,
                  ]}
                >
                  {chart.writeRowAmount(row)}
                </ChartAmount>
              </View>
            )
          })}
        </View>

        <WaterfallTouch chart={chart} rowHeight={ROW_HEIGHT} />
      </View>
    </WaterfallReader>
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
