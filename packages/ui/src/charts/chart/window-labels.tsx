import { StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import { LABEL_LINE_HEIGHT } from './axis'
import {
  fadeBesideWindow,
  guessWidth,
  readCenterInWindow,
  type WindowView,
} from './window'

interface ChartWindowLabelsProps {
  labels: readonly string[]
  view: WindowView
  plotWidth: number
}

const LABEL_ROOM = 120

// The names below a plot that can show a part of all places.
export function ChartWindowLabels({
  labels,
  view,
  plotWidth,
}: ChartWindowLabelsProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.row}>
      {view.labels.map(function showLabel({ slot, strength }) {
        const words = labels[slot] ?? ''
        const center = readCenterInWindow({
          slot,
          shownWindow: view,
          plotWidth,
        })

        // The last name ends with the plot instead of hanging out of the card.
        const lastCenter = plotWidth - guessWidth(words) / 2
        const place = {
          start: Math.min(center, lastCenter) - LABEL_ROOM / 2,
          opacity: strength * fadeBesideWindow(center, plotWidth),
        }

        return (
          <Text key={slot} numberOfLines={1} style={[styles.label, place]}>
            {words}
          </Text>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      height: LABEL_LINE_HEIGHT,
      pointerEvents: 'none',
    },
    label: {
      position: 'absolute',
      width: LABEL_ROOM,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: LABEL_LINE_HEIGHT,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
