import { StyleSheet, View } from 'react-native'
import { Line, Path, Text as SliceLabel } from 'react-native-svg'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { writeKnownAmount } from './chart-amounts'
import {
  PieChartDrawing,
  PieChartLegend,
  PieChartNames,
  type PieChartProps,
  PieChartRoot,
  PieChartSlices,
  readBoxSpan,
} from './pie-chart-parts'

export {
  type PieChartLayout,
  type PieSlice,
  readBoxSpan,
  readSliceAngles,
} from './pie-chart-parts'

// Steps of one colour stay apart in light and dark, which design greys do not.
const SLICE_STRENGTHS = [1, 0.64, 0.4, 0.2]
const SLICE_GAP_WIDTH = 2
const DONUT_HOLE_SHARE = 0.5

const WIDEST_PIE = 240
const WIDEST_LABELED_PIE = 340
const PIE_EDGE = 2
const NAME_DISTANCE = 28
const LEADER_LENGTH = 8
// Room for the names around a labeled pie.
const NAME_MARGIN = 56

const LEGEND_DOT_SIDE = 8

export function PieChart(settings: PieChartProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isLabeled = settings.layout == 'labeled'
  let widestSide = WIDEST_PIE
  let edge = PIE_EDGE

  if (isLabeled) {
    widestSide = WIDEST_LABELED_PIE
    edge = NAME_DISTANCE + NAME_MARGIN
  }

  const boxSpan = readBoxSpan(StyleSheet.flatten(settings.style), widestSide)

  return (
    <PieChartRoot
      {...settings}
      boxStyle={[styles.chart, boxSpan, settings.style]}
      drawingStyle={styles.drawing}
      sizes={{
        widestSide,
        edge,
        holeShare: DONUT_HOLE_SHARE,
        nameDistance: NAME_DISTANCE,
        leaderLength: LEADER_LENGTH,
        sliceStrengths: SLICE_STRENGTHS,
      }}
      squareStyle={styles.square}
    >
      <PieChartDrawing>
        <PieChartSlices>
          {function showSlice(slice) {
            // evenodd cuts the inner loop out when the slice is a full donut.
            return (
              <Path
                d={slice.path}
                fill={design.primary}
                fillOpacity={slice.strength}
                fillRule="evenodd"
                stroke={design.background}
                strokeLinejoin="round"
                strokeWidth={SLICE_GAP_WIDTH}
              />
            )
          }}
        </PieChartSlices>

        <PieChartNames>
          {function showName(slice) {
            return (
              <>
                <Line
                  stroke={design.primaryInk}
                  strokeOpacity={slice.strength}
                  strokeWidth={1}
                  x1={slice.spot.startLeft}
                  x2={slice.spot.endLeft}
                  y1={slice.spot.startTop}
                  y2={slice.spot.endTop}
                />
                <SliceLabel
                  alignmentBaseline="middle"
                  fill={design.foreground}
                  fontSize={design.labelSize}
                  textAnchor="middle"
                  x={slice.spot.nameLeft}
                  y={slice.spot.nameTop}
                >
                  {slice.name}
                </SliceLabel>
              </>
            )
          }}
        </PieChartNames>
      </PieChartDrawing>

      <PieChartLegend style={styles.legend}>
        {function showLegendRow(slice) {
          return (
            <View style={styles.legendRow}>
              <View style={[styles.dot, { opacity: slice.strength }]} />
              <Text style={styles.legendName}>{slice.name}</Text>
              <Text style={styles.legendAmount}>
                {writeKnownAmount(slice.amount, String)}
              </Text>
            </View>
          )
        }}
      </PieChartLegend>
    </PieChartRoot>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    chart: {
      width: '100%',
    },
    drawing: {
      width: '100%',
      flexGrow: 1,
    },
    square: {
      width: '100%',
      aspectRatio: 1,
    },
    legend: {
      gap: design.captionGap,
      width: '100%',
      maxWidth: 240,
    },
    legendRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: design.actionGap,
    },
    dot: {
      backgroundColor: design.primary,
      borderRadius: LEGEND_DOT_SIDE / 2,
      height: LEGEND_DOT_SIDE,
      width: LEGEND_DOT_SIDE,
    },
    legendName: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    legendAmount: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
