import { Pressable } from 'react-native'
import { useLocale } from '../design/locale'
import { nameWithChoice } from '../design/spoken-name'
import { Text } from '../words-and-labels/text'
import { DayLeaf } from './date-picker-leaf'
import { useDatePickerLooks } from './date-picker-looks'
import { writeLongDay, writeSpokenDay } from './date-picker-rules'

interface DayFieldWords {
  openCalendar: string
  placeholder: string
}

interface DayFieldProps {
  day: Date | null
  words: DayFieldWords
  isOpen: boolean
  disabled?: boolean
  onPress: () => void
}

// The button that opens the calendar. The leaf at its end says which weekday is
// chosen, as the clock at the end of a time field shows the time.
export function DayField({
  day,
  words,
  isOpen,
  disabled = false,
  onPress,
}: DayFieldProps) {
  const styles = useDatePickerLooks()
  const locale = useLocale()

  let shownDay = words.placeholder
  let spokenDay = words.placeholder

  if (day != null) {
    shownDay = writeLongDay(day, locale)
    spokenDay = writeSpokenDay(day, locale)
  }

  return (
    <Pressable
      accessibilityLabel={nameWithChoice(words.openCalendar, spokenDay)}
      accessibilityRole="button"
      aria-disabled={disabled}
      aria-expanded={isOpen}
      disabled={disabled}
      style={function pickFieldLook({ pressed }) {
        return [styles.fieldButton, pressed && styles.pressedField]
      }}
      onPress={onPress}
    >
      <Text
        numberOfLines={1}
        style={[styles.fieldDay, day == null && styles.placeholder]}
      >
        {shownDay}
      </Text>

      <DayLeaf day={day} />
    </Pressable>
  )
}
