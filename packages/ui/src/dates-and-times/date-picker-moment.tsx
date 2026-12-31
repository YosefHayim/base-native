import { useRef, useState } from 'react'
import { View, type ViewInstance } from 'react-native'
import { useWords } from '../hooks/use-words'
import { Calendar } from './calendar'
import { DayField } from './date-picker-day-field'
import { FloatingCalendar } from './date-picker-floating-calendar'
import { useDatePickerLooks } from './date-picker-looks'
import {
  type DateLimits,
  joinDayAndTime,
  readTimeLimits,
  readTimeOfDay,
} from './date-picker-rules'
import type { AllDatePickerWords } from './date-picker-words'
import { TimeField } from './time-picker-field'
import { TimeWheels } from './time-picker-wheels'
import {
  type Clock,
  englishTimePickerWords,
  useTimeFormat,
} from './time-picker-words'

interface MomentFieldsProps {
  mode: 'time' | 'date-time'
  moment: Date | null
  onMomentChange: (moment: Date | null) => void
  words: AllDatePickerWords
  dayLimits: DateLimits
  minuteStep: number
  clock: Clock | undefined
}

type OpenPart = 'calendar' | 'wheels' | 'none'

// The day and the time stand side by side. The moment is ready once both are
// there; until then the first one waits here.
export function MomentFields({
  mode,
  moment,
  onMomentChange,
  words,
  dayLimits,
  minuteStep,
  clock,
}: MomentFieldsProps) {
  const styles = useDatePickerLooks()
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
  const isTimeOfToday = mode == 'time' && day == null
  let dayOfLimits = day

  if (isTimeOfToday) {
    dayOfLimits = new Date()
  }

  const time = readMomentTime(moment) ?? waitingTime
  const limits = { ...dayLimits, minuteStep }
  const timeLimits = readTimeLimits(dayOfLimits, limits)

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
    // A picker that stands open past midnight saves the new day.
    if (isTimeOfToday) {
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
    <View style={styles.momentColumn}>
      <View ref={fields} collapsable={false} style={styles.momentFields}>
        {mode == 'date-time' && (
          <View style={styles.dayField}>
            <DayField
              day={day}
              isOpen={openPart == 'calendar'}
              words={words}
              onPress={toggleCalendar}
            />
          </View>
        )}

        <View style={styles.timeField}>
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
          words={words.calendar}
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
