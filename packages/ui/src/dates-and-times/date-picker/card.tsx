import type { ReactNode } from 'react'
import { ScrollView, View } from 'react-native'
import type { Design } from '../design/design'
import { readDayGridSize } from './calendar-day-grid'
import { useDatePickerLooks } from './date-picker-looks'

interface MonthCardProps {
  children: ReactNode
}

// The whole sheet that the leaves are torn from, with the same strip on top.
// In a narrow place its margins give way first, and then the month scrolls.
export function MonthCard({ children }: MonthCardProps) {
  const styles = useDatePickerLooks()

  return (
    <View style={styles.card}>
      <View style={styles.cardBinding} />

      <ScrollView
        horizontal={true}
        alwaysBounceHorizontal={false}
        contentContainerStyle={styles.month}
        showsHorizontalScrollIndicator={false}
      >
        <View style={styles.monthMargin} />
        {children}
        <View style={styles.monthMargin} />
      </ScrollView>
    </View>
  )
}

export const CARD_LINE = 1

export function readMonthCardWidth(design: Design) {
  const { width: monthWidth } = readDayGridSize(0, design)

  return monthWidth + design.dialogGap * 2 + CARD_LINE * 2
}
