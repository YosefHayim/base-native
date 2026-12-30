import { Pressable, StyleSheet } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { nameWithChoice } from '../design/spoken-name'
import { Text } from '../words-and-labels/text'
import { DayLeaf } from './date-picker-leaf'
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
  const styles = useStyles(createStyles)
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
        return [styles.field, pressed && styles.pressedField]
      }}
      onPress={onPress}
    >
      <Text
        numberOfLines={1}
        style={[styles.day, day == null && styles.placeholder]}
      >
        {shownDay}
      </Text>

      <DayLeaf day={day} />
    </Pressable>
  )
}

const LEAF_EDGE = 4

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    field: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      minHeight: design.controlHeight,
      paddingVertical: LEAF_EDGE,
      paddingStart: design.fieldPaddingHorizontal,
      paddingEnd: LEAF_EDGE,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    pressedField: {
      opacity: 0.6,
    },
    day: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 4,
    },
    placeholder: {
      color: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
