import { useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useLanguage,
  useStyles,
} from '../design/design-provider'
import type { SomeWords, WeekStart } from '../design/language'
import { Announcement } from '../device/announcement'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { type Clock, useTimeFormat } from './time-picker-words'
import { WeeklyHoursDay } from './weekly-hours-day'
import { useWeekMoment } from './weekly-hours-now'
import { WeeklyHoursReading } from './weekly-hours-reading'
import {
  copyDayHours,
  listDaysFrom,
  listStartingHours,
  type OpenHours,
  readDayHours,
  type WeekDay,
  type WeekHours,
} from './weekly-hours-rules'
import {
  englishWeeklyHoursWords,
  type WeeklyHoursWords,
  writeDayName,
} from './weekly-hours-words'

export type { OpenHours, WeekDay, WeekHours } from './weekly-hours-rules'
export { hasHoursProblem } from './weekly-hours-rules'

interface WeeklyHoursProps {
  // A day that is empty or left out is closed.
  value?: WeekHours
  defaultValue?: WeekHours
  onValueChange?: (weekHours: WeekHours) => void
  // For customers: the week to read, and whether it is open now.
  readOnly?: boolean
  // The moment on the shop's own clock. Without it, the clock of the phone.
  now?: Date
  weekStartsOn?: WeekStart
  clock?: Clock
  minuteStep?: number
  disabled?: boolean
  words?: SomeWords<WeeklyHoursWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function WeeklyHours({
  value,
  defaultValue = {},
  onValueChange,
  readOnly = false,
  now,
  weekStartsOn,
  clock,
  minuteStep = 15,
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: WeeklyHoursProps) {
  const [weekHours, changeWeekHours] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  // What a day had before it closed, so it gets it back when it opens again.
  const [hoursBefore, setHoursBefore] = useState<WeekHours>({})
  const [expandedDay, setExpandedDay] = useState<WeekDay | null>(null)
  const [news, setNews] = useState('')

  const styles = useStyles(createStyles)
  const language = useLanguage()
  const format = useTimeFormat(clock)
  const words = useWords('weeklyHours', englishWeeklyHoursWords, passedWords)
  const moment = useWeekMoment(now)

  const days = listDaysFrom(weekStartsOn ?? language.weekStartsOn)

  function changeWeek(nextWeekHours: WeekHours) {
    setNews('')
    changeWeekHours(nextWeekHours)
  }

  function openDay(day: WeekDay) {
    const dayHours = hoursBefore[day] ?? listStartingHours()

    setExpandedDay(day)
    changeWeek({ ...weekHours, [day]: dayHours })
  }

  function closeDay(day: WeekDay) {
    setHoursBefore({ ...hoursBefore, [day]: readDayHours(weekHours, day) })
    changeWeek({ ...weekHours, [day]: [] })
  }

  function showDay(day: WeekDay) {
    const otherDays = days.filter(function isOther(otherDay) {
      return otherDay != day
    })

    function handleOpenChange(isOpen: boolean) {
      if (isOpen) {
        openDay(day)
        return
      }

      closeDay(day)
    }

    function handleExpandedChange(isExpanded: boolean) {
      if (isExpanded) {
        setExpandedDay(day)
        return
      }

      setExpandedDay(null)
    }

    function handleHoursChange(dayHours: readonly OpenHours[]) {
      if (dayHours.length == 0) {
        closeDay(day)
        return
      }

      changeWeek({ ...weekHours, [day]: dayHours })
    }

    function handleCopy(daysToFill: readonly WeekDay[]) {
      changeWeek(copyDayHours(weekHours, day, daysToFill))
      setNews(words.dayCopied(writeDayName(day, format.locale)))
    }

    return (
      <WeeklyHoursDay
        key={day}
        day={day}
        disabled={disabled}
        format={format}
        isExpanded={expandedDay == day && disabled == false}
        minuteStep={minuteStep}
        otherDays={otherDays}
        weekHours={weekHours}
        words={words}
        onCopy={handleCopy}
        onExpandedChange={handleExpandedChange}
        onHoursChange={handleHoursChange}
        onOpenChange={handleOpenChange}
      />
    )
  }

  if (readOnly) {
    return (
      <Entrance preset={entrance} style={[styles.week, style]}>
        <WeeklyHoursReading
          days={days}
          format={format}
          now={moment}
          weekHours={weekHours}
          words={words}
        />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.week, style]}>
      <View aria-label={words.week} role="group">
        {days.map(showDay)}
      </View>

      <Announcement words={news} />
    </Entrance>
  )
}

function createStyles(_design: Design) {
  const styles = StyleSheet.create({
    week: {
      width: '100%',
    },
  })

  return styles
}

prepareStyles(createStyles)
