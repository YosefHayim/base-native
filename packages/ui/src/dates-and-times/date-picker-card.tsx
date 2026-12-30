import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { readDayGridSize } from './calendar-day-grid'
import { BINDING_HEIGHT } from './date-picker-leaf'

interface MonthCardProps {
  children: ReactNode
}

// The whole sheet that the leaves are torn from, with the same strip on top.
// In a narrow place its margins give way first, and then the month scrolls.
export function MonthCard({ children }: MonthCardProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.card}>
      <View style={styles.binding} />

      <ScrollView
        horizontal={true}
        alwaysBounceHorizontal={false}
        contentContainerStyle={styles.month}
        showsHorizontalScrollIndicator={false}
      >
        <View style={styles.margin} />
        {children}
        <View style={styles.margin} />
      </ScrollView>
    </View>
  )
}

const CARD_LINE = 1

export function readMonthCardWidth(design: Design) {
  const { width: monthWidth } = readDayGridSize(0, design)

  return monthWidth + design.dialogGap * 2 + CARD_LINE * 2
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      alignSelf: 'flex-start',
      width: readMonthCardWidth(design),
      maxWidth: '100%',
      overflow: 'hidden',
      borderWidth: CARD_LINE,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
    },
    binding: {
      height: BINDING_HEIGHT,
      backgroundColor: design.foreground,
    },
    month: {
      minWidth: '100%',
      // A month that slides away doesn't make the card scroll.
      overflow: 'hidden',
      paddingVertical: design.dialogGap,
    },
    margin: {
      flex: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
