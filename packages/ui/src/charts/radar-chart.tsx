import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  type RadarChartProps,
  RadarChartRoot,
  readBoxSpan,
} from './radar-chart-parts'

export {
  type RadarScore,
  readBoxSpan,
  readRadarPoint,
} from './radar-chart-parts'

const WIDEST_SIDE = 312
const NARROW_SIDE = 220
const WIDE_LABEL_BOX = 72
const NARROW_LABEL_BOX = 50
const WIDE_LABEL_GAP = 14
const NARROW_LABEL_GAP = 6
const LABEL_LINE_HEIGHT = 18

const RING_PORTIONS = [0.25, 0.5, 0.75, 1]
const GRID_WIDTH = 1
const SCORE_STROKE_WIDTH = 2
const SCORE_FILL_OPACITY = 0.16

export function RadarChart(settings: RadarChartProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const boxSpan = readBoxSpan(StyleSheet.flatten(settings.style), WIDEST_SIDE)

  return (
    <RadarChartRoot
      {...settings}
      boxStyle={[styles.chart, boxSpan, settings.style]}
      drawingStyle={styles.drawing}
      labelStyle={styles.label}
      look={{
        widestSide: WIDEST_SIDE,
        narrowSide: NARROW_SIDE,
        wideLabelBox: WIDE_LABEL_BOX,
        narrowLabelBox: NARROW_LABEL_BOX,
        wideLabelGap: WIDE_LABEL_GAP,
        narrowLabelGap: NARROW_LABEL_GAP,
        labelLineHeight: LABEL_LINE_HEIGHT,
        ringPortions: RING_PORTIONS,
        gridColor: design.border,
        gridWidth: GRID_WIDTH,
        gridFill: design.transparent,
        scoreFill: design.primary,
        scoreFillOpacity: SCORE_FILL_OPACITY,
        scoreStroke: design.primaryInk,
        scoreStrokeWidth: SCORE_STROKE_WIDTH,
      }}
      roomStyle={styles.room}
    />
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
    room: {
      width: '100%',
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      height: LABEL_LINE_HEIGHT,
      lineHeight: LABEL_LINE_HEIGHT,
      position: 'absolute',
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
