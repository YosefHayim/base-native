import { useRef, useState } from 'react'
import { Pressable, StyleSheet, View, type ViewInstance } from 'react-native'
import { Calendar, type CalendarLabels } from './calendar'
import { FloatingCalendar } from './date-picker-floating-calendar'
import {
  joinDayAndTime,
  readTimeLimits,
  readTimeOfDay,
} from './date-picker-rules'
import { ChevronDownMark } from './marks'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { TimeField } from './time-picker-field'
import { TimeWheels } from './time-picker-wheels'
import {
  type Clock,
  englishTimePickerWords,
  type TimePickerLabels,
  useTimeFormat,
} from './time-picker-words'
import { useWords } from './use-words'

interface MomentLabels {
  openCalendar: string
  placeholder: string
  timeLabel: string
  time?: Partial<TimePickerLabels>
  calendar?: Partial<CalendarLabels>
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
  labels: MomentLabels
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
  labels,
  dayLimits,
  minuteStep,
  clock,
}: MomentFieldsProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const format = useTimeFormat(clock)
  const fields = useRef<ViewInstance>(null)
  const [waitingDay, setWaitingDay] = useState<Date | null>(null)
  const [waitingTime, setWaitingTime] = useState<number | null>(null)
  const [openPart, setOpenPart] = useState<OpenPart>('none')

  const words = useWords('timePicker', englishTimePickerWords, {
    title: labels.timeLabel,
    ...labels.time,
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

  return (
    <View style={looks.column}>
      <View ref={fields} collapsable={false} style={looks.fields}>
        {mode == 'date-time' && (
          <Pressable
            accessibilityLabel={labels.openCalendar}
            accessibilityRole="button"
            accessibilityState={{ expanded: openPart == 'calendar' }}
            onPress={toggleCalendar}
            style={looks.dayField}
          >
            <Text
              numberOfLines={1}
              style={[looks.dayWords, day == null && looks.placeholder]}
            >
              {writeDayOrHint(day, { writeDay, hint: labels.placeholder })}
            </Text>
            <ChevronDownMark color={theme.mutedForeground} />
          </Pressable>
        )}

        <View style={looks.timeField}>
          <TimeField
            disabled={false}
            format={format}
            invalid={false}
            isOpen={openPart == 'wheels'}
            label={labels.timeLabel}
            labels={words}
            limits={timeLimits}
            placeholder={labels.timeLabel}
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
          labels={labels.calendar ?? {}}
          mode="single"
          onValueChange={takeDay}
          value={day}
        />
      </FloatingCalendar>

      <TimeWheels
        anchorRef={fields}
        format={format}
        isOpen={openPart == 'wheels'}
        labels={words}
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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    column: {
      alignSelf: 'stretch',
      gap: theme.dialogGap,
      width: '100%',
      maxWidth: theme.dialogMaxWidth,
    },
    fields: {
      flexDirection: 'row',
      // In a narrow place the time goes below the day, so both can be read.
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      gap: theme.actionGap,
    },
    dayField: {
      flexGrow: 3,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: NARROWEST_DAY,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      height: theme.controlHeight,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: theme.input,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.background,
    },
    dayWords: {
      flex: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    placeholder: {
      color: theme.mutedForeground,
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
