import { useRef, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { Calendar } from './calendar'
import type { CalendarSpan } from './calendar-days'
import { MonthCard } from './date-picker-card'
import { DayField } from './date-picker-day-field'
import { FloatingCalendar } from './date-picker-floating-calendar'
import { MomentFields } from './date-picker-moment'
import type { DateLimits } from './date-picker-rules'
import { SpanPicker } from './date-picker-span'
import {
  type AllDatePickerWords,
  type DatePickerWords,
  englishDatePickerWords,
  type InnerWords,
} from './date-picker-words'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import type { SomeWords } from './language'
import type { Clock } from './time-picker-words'
import { useWords } from './use-words'

export type { DatePickerWords } from './date-picker-words'

export type DatePickerMode = 'date' | 'time' | 'date-time'

type DatePickerLayout =
  'single' | 'rangePresets' | 'calendar' | 'calendarCard' | 'range'

interface DatePickerProps extends DateLimits {
  words?: SomeWords<DatePickerWords> & InnerWords
  mode?: DatePickerMode
  // How a day is picked. The other modes have one look.
  layout?: DatePickerLayout
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (moment: Date | null) => void
  onRangeChange?: (range: CalendarSpan) => void
  minuteStep?: number
  clock?: Clock
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function DatePicker({
  words: ownWords,
  mode = 'date',
  layout = 'single',
  value,
  defaultValue = null,
  onValueChange,
  onRangeChange,
  minDate,
  maxDate,
  minuteStep = 5,
  clock,
  style,
  entrance,
}: DatePickerProps) {
  const [ownMoment, setOwnMoment] = useState(defaultValue)
  const pickerWords = useWords('datePicker', englishDatePickerWords, ownWords)

  const words = {
    ...pickerWords,
    calendar: ownWords?.calendar ?? {},
    time: ownWords?.time ?? {},
  }
  const limits: DateLimits = {}

  if (minDate != null) {
    limits.minDate = minDate
  }

  if (maxDate != null) {
    limits.maxDate = maxDate
  }

  let moment = ownMoment

  // Null is a choice of the app: nothing is picked. Undefined leaves it to us.
  if (value !== undefined) {
    moment = value
  }

  function takeMoment(nextMoment: Date | null) {
    setOwnMoment(nextMoment)
    onValueChange?.(nextMoment)
  }

  const isRange = layout == 'range' || layout == 'rangePresets'

  return (
    <Entrance preset={entrance} style={style}>
      {mode != 'date' && (
        <MomentFields
          clock={clock}
          dayLimits={limits}
          minuteStep={minuteStep}
          mode={mode}
          moment={moment}
          words={words}
          onMomentChange={takeMoment}
        />
      )}

      {mode == 'date' && isRange && (
        <SpanPicker
          hasPresets={layout == 'rangePresets'}
          limits={limits}
          words={words}
          onSpanChange={onRangeChange}
        />
      )}

      {mode == 'date' && isRange == false && (
        <DayPicker
          day={moment}
          layout={layout}
          limits={limits}
          words={words}
          onDayChange={takeMoment}
        />
      )}
    </Entrance>
  )
}

interface DayPickerProps {
  day: Date | null
  layout: DatePickerLayout
  limits: DateLimits
  words: AllDatePickerWords
  onDayChange: (day: Date) => void
}

function DayPicker({
  day,
  layout,
  limits,
  words,
  onDayChange,
}: DayPickerProps) {
  const looks = useLooks(describeLooks)
  const fieldRef = useRef<ViewInstance>(null)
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

  const month = (
    <Calendar
      {...limits}
      entrance="none"
      labels={words.calendar}
      mode="single"
      value={day}
      onValueChange={takeDay}
    />
  )

  if (layout == 'calendar') {
    return month
  }

  if (layout == 'calendarCard') {
    return <MonthCard>{month}</MonthCard>
  }

  return (
    <View ref={fieldRef} collapsable={false} style={looks.field}>
      <DayField
        day={day}
        isOpen={isOpen}
        words={words}
        onPress={toggleCalendar}
      />

      <FloatingCalendar
        anchorRef={fieldRef}
        isOpen={isOpen}
        onClose={closeCalendar}
      >
        {month}
      </FloatingCalendar>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    field: {
      width: '100%',
      maxWidth: design.dialogMaxWidth,
    },
  })

  return looks
}

prepareLooks(describeLooks)
