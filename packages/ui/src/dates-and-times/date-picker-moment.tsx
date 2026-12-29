import { useRef, useState } from 'react'
import { Pressable, StyleSheet, View, type ViewInstance } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { nameWithChoice } from '../design/spoken-name'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { ChevronDownMark } from '../icons/marks'
import { Calendar, type CalendarWords } from './calendar'
import { FloatingCalendar } from './date-picker-floating-calendar'
import {
  joinDayAndTime,
  readTimeLimits,
  readTimeOfDay,
} from './date-picker-rules'
import { TimeField } from './time-picker-field'
import { TimeWheels } from './time-picker-wheels'
import {
  type Clock,
  englishTimePickerWords,
  type TimePickerWords,
  useTimeFormat,
} from './time-picker-words'

interface MomentWords {
  openCalendar: string
  placeholder: string
  timeLabel: string
  time?: SomeWords<TimePickerWords>
  calendar?: SomeWords<CalendarWords>
}

interface DayLimits {
  minDate?: Date
  maxDate?: Date
}

interface MomentFieldsProps {
  mode: 'time' | 'date-time'
  moment: Date | null
  onMomentChange: (moment: Date | null) => void
  writeDay: (day: Date) => string
  words: MomentWords
  dayLimits: DayLimits
  minuteStep: number
  clock: Clock | undefined
}

type OpenPart = 'calendar' | 'wheels' | 'none'

const NARROWEST_DAY = 140
const NARROWEST_TIME = 100

// The day and the time stand side by side. The moment is ready once both are
// there; until then the first one waits here.
export function MomentFields({
  mode,
  moment,
  onMomentChange,
  writeDay,
  words,
  dayLimits,
  minuteStep,
  clock,
}: MomentFieldsProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const format = useTimeFormat(clock)
  const fields = useRef<ViewInstance>(null)
  const [waitingDay, setWaitingDay] = useState<Date | null>(null)
  const [waitingTime, setWaitingTime] = useState<number | null>(null)
  const [openPart, setOpenPart] = useState<OpenPart>('none')

  const timeWords = useWords('timePicker', englishTimePickerWords, {
    title: words.timeLabel,
    ...words.time,
  })
  const day = moment ?? waitingDay
  const time = readMomentTime(moment) ?? waitingTime
  const limits = { ...dayLimits, minuteStep }
  const timeLimits = readTimeLimits(day, limits)

  function joinParts(nextDay: Date | null, nextTime: number | null) {
    if (nextDay == null || nextTime == null) {
      setWaitingDay(nextDay)
      setWaitingTime(nextTime)

      if (moment != null) {
        onMomentChange(null)
      }

      return
    }

    setWaitingDay(null)
    setWaitingTime(null)
    onMomentChange(joinDayAndTime(nextDay, nextTime, limits))
  }

  function takeDay(nextDay: Date) {
    setOpenPart('none')
    joinParts(nextDay, time)
  }

  function takeTime(nextTime: number | null) {
    if (mode == 'time' && day == null) {
      joinParts(new Date(), nextTime)
      return
    }

    joinParts(day, nextTime)
  }

  function toggleCalendar() {
    setOpenPart(pickNextPart(openPart, 'calendar'))
  }

  function toggleWheels() {
    setOpenPart(pickNextPart(openPart, 'wheels'))
  }

  function closePart() {
    setOpenPart('none')
  }

  const dayText = writeDayOrHint(day, { writeDay, hint: words.placeholder })

  return (
    <View style={looks.column}>
      <View ref={fields} collapsable={false} style={looks.fields}>
        {mode == 'date-time' && (
          <Pressable
            accessibilityLabel={nameWithChoice(words.openCalendar, dayText)}
            accessibilityRole="button"
            accessibilityState={{ expanded: openPart == 'calendar' }}
            onPress={toggleCalendar}
            style={looks.dayField}
          >
            <Text
              numberOfLines={1}
              style={[looks.dayWords, day == null && looks.placeholder]}
            >
              {dayText}
            </Text>
            <ChevronDownMark color={design.mutedForeground} />
          </Pressable>
        )}

        <View style={looks.timeField}>
          <TimeField
            disabled={false}
            format={format}
            invalid={false}
            isOpen={openPart == 'wheels'}
            label={words.timeLabel}
            words={timeWords}
            limits={timeLimits}
            placeholder={words.timeLabel}
            time={time}
            onOpenPress={toggleWheels}
            onTimeChange={takeTime}
          />
        </View>
      </View>

      <FloatingCalendar
        anchorRef={fields}
        isOpen={openPart == 'calendar'}
        onClose={closePart}
      >
        <Calendar
          {...dayLimits}
          words={words.calendar ?? {}}
          mode="single"
          onValueChange={takeDay}
          value={day}
        />
      </FloatingCalendar>

      <TimeWheels
        anchorRef={fields}
        format={format}
        isOpen={openPart == 'wheels'}
        words={timeWords}
        limits={timeLimits}
        time={time}
        onClose={closePart}
        onTimeChange={takeTime}
      />
    </View>
  )
}

interface DayWriter {
  writeDay: (day: Date) => string
  hint: string
}

function writeDayOrHint(day: Date | null, { writeDay, hint }: DayWriter) {
  if (day == null) {
    return hint
  }

  return writeDay(day)
}

function readMomentTime(moment: Date | null): number | null {
  if (moment == null) {
    return null
  }

  return readTimeOfDay(moment)
}

function pickNextPart(openPart: OpenPart, pressedPart: OpenPart): OpenPart {
  if (openPart == pressedPart) {
    return 'none'
  }

  return pressedPart
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    column: {
      alignSelf: 'stretch',
      gap: design.dialogGap,
      width: '100%',
      maxWidth: design.dialogMaxWidth,
    },
    fields: {
      flexDirection: 'row',
      // In a narrow place the time goes below the day, so both can be read.
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      gap: design.actionGap,
    },
    dayField: {
      flexGrow: 3,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: NARROWEST_DAY,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      height: design.controlHeight,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    dayWords: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    placeholder: {
      color: design.mutedForeground,
    },
    timeField: {
      flexGrow: 2,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: NARROWEST_TIME,
    },
  })

  return looks
}

prepareLooks(describeLooks)
