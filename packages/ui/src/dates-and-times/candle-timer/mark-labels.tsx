import { StyleSheet, useWindowDimensions, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import { type CandleMark, measureShareLeft, spreadLabels } from './clock'
import { findWaxTop, STAGE_HEIGHT, STAGE_WIDTH, WAX_RADIUS } from './drawing'

interface CandleMarkLabelsProps {
  marks: readonly CandleMark[]
  seconds: number
  shareLeft: number
  scale: number
  counterweight?: boolean
}

// The app's own words beside the candle, each at the height of its line. As a
// counterweight they stand unseen on the other side, so the candle stays in the
// middle. In a narrow place that room is the first to go.
export function CandleMarkLabels({
  marks,
  seconds,
  shareLeft,
  scale,
  counterweight: isCounterweight = false,
}: CandleMarkLabelsProps) {
  const styles = useStyles(createStyles)
  const { fontScale } = useWindowDimensions()
  const rowHeight = LABEL_HEIGHT * fontScale

  const namedMarks = marks.filter(function hasLabel(mark) {
    return mark.label != null && mark.label != ''
  })

  if (namedMarks.length == 0) {
    return null
  }

  const marksFromTop = namedMarks.sort(function compareHeights(one, other) {
    return other.secondsLeft - one.secondsLeft
  })

  const lineHeights = marksFromTop.map(function findLineHeight(mark) {
    const markShare = measureShareLeft(mark.secondsLeft, seconds)

    return findWaxTop(markShare) * scale
  })

  const labelHeights = spreadLabels(lineHeights, rowHeight)

  // The stage is wider than the wax, so the words move in beside it.
  const roomBesideWax = (STAGE_WIDTH / 2 - WAX_RADIUS) * scale - GAP_TO_WAX
  const columnSize = {
    height: STAGE_HEIGHT * scale,
    marginStart: -roomBesideWax,
    minWidth: roomBesideWax,
  }

  return (
    <View
      aria-hidden={isCounterweight}
      style={[
        styles.column,
        columnSize,
        isCounterweight && styles.counterweight,
      ]}
    >
      {marksFromTop.map(function showLabel(mark, index) {
        const isPassed =
          measureShareLeft(mark.secondsLeft, seconds) >= shareLeft
        const labelHeight = labelHeights[index] ?? 0

        // The rows above already push this one down by their own height.
        const place = {
          top: labelHeight - rowHeight * (index + 0.5),
          height: rowHeight,
        }

        return (
          <View
            key={`${mark.secondsLeft}-${mark.label}`}
            style={[styles.row, place]}
          >
            <View style={[styles.line, isPassed && styles.linePassed]} />
            <Text
              numberOfLines={1}
              style={[styles.label, isPassed && styles.labelPassed]}
            >
              {mark.label}
            </Text>
          </View>
        )
      })}
    </View>
  )
}

const LABEL_HEIGHT = 20
const GAP_TO_WAX = 6

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    column: {
      flexShrink: 1,
    },
    counterweight: {
      flexShrink: 100000,
      opacity: 0,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    line: {
      width: 24,
      height: 1,
      backgroundColor: design.ring,
    },
    linePassed: {
      width: 4,
      height: 4,
      marginStart: 20,
      borderRadius: 2,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 14,
      lineHeight: LABEL_HEIGHT,
    },
    labelPassed: {
      color: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
