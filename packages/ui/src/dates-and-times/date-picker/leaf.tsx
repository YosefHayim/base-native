import { View } from 'react-native'
import { useLocale } from '../design/locale'
import { Text } from '../words-and-labels/text'
import { useDatePickerLooks } from './date-picker-looks'

interface DayLeafProps {
  // Null is a small month, with every day still to choose from.
  day: Date | null
}

// A leaf of a paper calendar. It says the day of the week, which the written
// date leaves out.
export function DayLeaf({ day }: DayLeafProps) {
  const styles = useDatePickerLooks()
  const locale = useLocale()

  return (
    <View style={styles.leaf}>
      <View
        style={[styles.leafBinding, day != null && styles.chosenLeafBinding]}
      />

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
