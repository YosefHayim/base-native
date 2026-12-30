import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Text } from '../words-and-labels/text'

interface DayLeafProps {
  // Null is a small month, with every day still to choose from.
  day: Date | null
}

// A leaf of a paper calendar. It says the day of the week, which the written
// date leaves out.
export function DayLeaf({ day }: DayLeafProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()

  return (
    <View style={styles.leaf}>
      <View style={[styles.binding, day != null && styles.chosenBinding]} />

      {day == null && (
        <View style={styles.unchosenDays}>
          <View style={styles.dayDots}>
            <View style={styles.dayDot} />
            <View style={styles.dayDot} />
            <View style={styles.dayDot} />
          </View>

          <View style={styles.dayDots}>
            <View style={styles.dayDot} />
            <View style={styles.dayDot} />
            <View style={styles.dayDot} />
          </View>
        </View>
      )}

      {day != null && (
        <Text numberOfLines={1} style={styles.weekday}>
          {day.toLocaleDateString(locale, { weekday: 'short' })}
        </Text>
      )}
    </View>
  )
}

export const BINDING_HEIGHT = 3
const LEAF_WIDTH = 40
// Between the leaf and the edge of the field around it.
const FIELD_EDGE = 5
const DOT_SIDE = 3
const DOT_GAP = 4

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    leaf: {
      flexShrink: 0,
      alignItems: 'center',
      minWidth: LEAF_WIDTH,
      // Larger text on a phone makes the leaf and its field higher.
      minHeight: design.controlHeight - FIELD_EDGE * 2,
      overflow: 'hidden',
      borderRadius: Math.max(design.radiusMedium - FIELD_EDGE + 1, 0),
      backgroundColor: design.secondary,
    },
    binding: {
      alignSelf: 'stretch',
      height: BINDING_HEIGHT,
      backgroundColor: design.emptyControl,
    },
    chosenBinding: {
      backgroundColor: design.foreground,
    },
    unchosenDays: {
      gap: DOT_GAP,
      marginVertical: 'auto',
    },
    dayDots: {
      flexDirection: 'row',
      gap: DOT_GAP,
    },
    dayDot: {
      width: DOT_SIDE,
      height: DOT_SIDE,
      borderRadius: DOT_SIDE / 2,
      backgroundColor: design.emptyControl,
    },
    weekday: {
      marginVertical: 'auto',
      paddingHorizontal: design.captionGap,
      color: design.foreground,
      fontSize: design.labelSize - 2,
      lineHeight: design.labelSize + 4,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
