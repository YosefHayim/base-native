import { DAYS_IN_WEEK } from '../time-units'

export interface DayLimits {
  minDate?: Date | undefined
  maxDate?: Date | undefined
}

export function addDays(day: Date, amount: number) {
  const year = day.getFullYear()
  const month = day.getMonth()
  const date = day.getDate() + amount

  return new Date(year, month, date)
}

export function startOfWeek(day: Date, weekStartsOn: number) {
  const daysPassed = (day.getDay() - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK

  return addDays(day, -daysPassed)
}

export function listWeekDays(weekStart: Date) {
  const offsets = [0, 1, 2, 3, 4, 5, 6]

  return offsets.map(function toDay(offset) {
    return addDays(weekStart, offset)
  })
}

export function readDayKey(day: Date) {
  const month = String(day.getMonth() + 1).padStart(2, '0')
  const date = String(day.getDate()).padStart(2, '0')

  return `${day.getFullYear()}-${month}-${date}`
}

export function isDayAllowed(day: Date, { minDate, maxDate }: DayLimits) {
  const dayKey = readDayKey(day)

  if (minDate != null && dayKey < readDayKey(minDate)) {
    return false
  }

  if (maxDate != null && dayKey > readDayKey(maxDate)) {
    return false
  }

  return true
}

export function hasAllowedDay(weekStart: Date, limits: DayLimits) {
  return listWeekDays(weekStart).some(function isOpen(day) {
    return isDayAllowed(day, limits)
  })
}

// The month named above the strip: the chosen day's while it is on screen,
// else the month most of the week belongs to.
export function pickCaptionDay(weekStart: Date, chosenDay: Date | null) {
  const middleDay = addDays(weekStart, 3)

  if (chosenDay == null) {
    return middleDay
  }

  const isChosenShown = listWeekDays(weekStart).some(function isChosen(day) {
    return readDayKey(day) == readDayKey(chosenDay)
  })

  if (isChosenShown) {
    return chosenDay
  }

  return middleDay
}
