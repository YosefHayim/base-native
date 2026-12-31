import { useRef, useState } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Stepper } from '../../navigation/stepper/stepper'
import { Text } from '../../words-and-labels/text/text'
import { Calendar } from '../calendar/calendar'
import { createDatePickerStyles } from '../date-picker/date-picker'
import { DayField } from '../date-picker/day-field'
import { FloatingCalendar } from '../date-picker/floating-calendar'
import { SharedDatePickerLooks } from '../date-picker/looks'
import { RepeatChoice } from './choice'
import { RepeatLine } from './line'
import {
  changeEndKind,
  listRepeatDays,
  type RepeatEnd,
  type RepeatRule,
} from './rules'
import type { RepeatPickerWords } from './words'

interface RepeatEndsProps {
  rule: RepeatRule
  startDate: Date
  words: RepeatPickerWords
  disabled: boolean
  onEndsChange: (ends: RepeatEnd) => void
}

interface EndDayProps {
  day: Date
  firstDay: Date
  label: string
  disabled: boolean
  onDayChange: (day: Date) => void
}

const END_KINDS: readonly RepeatEnd['kind'][] = ['never', 'day', 'count']

// "Ends never", "Ends on a day" with the day, or "Ends after 10 times".
export function RepeatEnds({
  rule,
  startDate,
  words,
  disabled,
  onEndsChange,
}: RepeatEndsProps) {
  const styles = useStyles(createStyles)
  const { ends } = rule

  const endlessRule: RepeatRule = { ...rule, ends: { kind: 'never' } }
  const [firstDay = startDate] = listRepeatDays(endlessRule, startDate, 1)

  const kindNames = {
    never: words.never,
    day: words.onADay,
    count: words.after,
  }
  const choices = END_KINDS.map(function toChoice(kind) {
    return { value: kind, label: kindNames[kind] }
  })

  function handleKindChange(kind: RepeatEnd['kind']) {
    onEndsChange(changeEndKind(rule, startDate, kind))
  }

  function handleDayChange(day: Date) {
    onEndsChange({ kind: 'day', day })
  }

  function handleCountChange(count: number) {
    onEndsChange({ kind: 'count', count })
  }

  return (
    <RepeatLine label={words.ends}>
      <RepeatChoice
        choices={choices}
        disabled={disabled}
        label={words.chooseEnd}
        value={ends.kind}
        onValueChange={handleKindChange}
      />

      {ends.kind == 'day' && (
        <EndDay
          day={ends.day}
          disabled={disabled}
          firstDay={firstDay}
          label={words.chooseEnd}
          onDayChange={handleDayChange}
        />
      )}

      {ends.kind == 'count' && (
        <View style={styles.count}>
          <Stepper
            disabled={disabled}
            entrance="none"
            max={Math.max(MOST_COUNT, ends.count)}
            min={1}
            value={ends.count}
            words={{ amount: words.chooseEnd }}
            onValueChange={handleCountChange}
          />

          <Text style={styles.times}>{words.times(ends.count)}</Text>
        </View>
      )}
    </RepeatLine>
  )
}

function EndDay({ day, firstDay, label, disabled, onDayChange }: EndDayProps) {
  const styles = useStyles(createStyles)
  const dayLooks = useStyles(createDatePickerStyles)
  const field = useRef<ViewInstance>(null)
  const [isOpen, setIsOpen] = useState(false)

  function toggleCalendar() {
    setIsOpen(isOpen == false)
  }

  function closeCalendar() {
    setIsOpen(false)
  }

  function takeDay(nextDay: Date) {
    setIsOpen(false)
    onDayChange(nextDay)
  }

  return (
    // The day looks as it does in a date picker.
    <SharedDatePickerLooks.Provider value={dayLooks}>
      <View
        ref={field}
        collapsable={false}
        style={[styles.day, disabled && styles.disabled]}
      >
        <DayField
          day={day}
          disabled={disabled}
          isOpen={isOpen}
          words={{ openCalendar: label, placeholder: '' }}
          onPress={toggleCalendar}
        />

        <FloatingCalendar
          anchorRef={field}
          isOpen={isOpen}
          onClose={closeCalendar}
        >
          <Calendar
            entrance="none"
            minDate={firstDay}
            mode="single"
            value={day}
            onValueChange={takeDay}
          />
        </FloatingCalendar>
      </View>
    </SharedDatePickerLooks.Provider>
  )
}

const MOST_COUNT = 999
// "September 29, 2027" and its leaf.
const NARROWEST_DAY = 200

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // A phone would squeeze a flexBasis into the rest of the line. With a minWidth
    // the field goes to the next line, as it does in a browser.
    day: {
      minWidth: NARROWEST_DAY,
      flexGrow: 1,
      maxWidth: NARROWEST_DAY * 1.2,
    },
    count: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    times: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
prepareStyles(createDatePickerStyles)
