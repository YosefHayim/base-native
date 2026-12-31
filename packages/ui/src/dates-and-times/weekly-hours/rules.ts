import { readClockTime, writeClockTime } from '../time-picker/rules'
import { MINUTES_IN_DAY } from '../time-units'

export type WeekDay =
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'

// Always written like '09:00', whatever clock the screen shows. A closing time
// before the opening time is on the next day: 20:00 to 02:00. From 00:00 to
// 00:00 is the whole day.
export interface OpenHours {
  opens: string
  closes: string
}

// A day that is empty or left out is closed.
export type WeekHours = Partial<Record<WeekDay, readonly OpenHours[]>>

// Two hours never share a minute. Hours that only touch are fine.
export type HoursProblem = 'same-time' | 'overlap' | 'runs-into-next-day'

// Minutes since midnight. A closing after midnight is more than a whole day.
export interface OpenMinutes {
  opensAt: number
  closesAt: number
}

export interface WeekMoment {
  day: WeekDay
  minute: number
}

export type OpenStatus =
  | { kind: 'always-open' }
  | { kind: 'always-closed' }
  | { kind: 'open'; closes: WeekMoment; isWithinOneDay: boolean }
  | { kind: 'closed'; opens: WeekMoment; isToday: boolean }

const MINUTES_IN_WEEK = 7 * MINUTES_IN_DAY

export const WEEK_DAYS: readonly WeekDay[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]

const USUAL_HOURS: OpenHours = { opens: '09:00', closes: '17:00' }
const PAUSE_BETWEEN_HOURS = 60
const LENGTH_OF_ADDED_HOURS = 4 * 60

export function listDaysFrom(firstDay: WeekDay): readonly WeekDay[] {
  const place = WEEK_DAYS.indexOf(firstDay)

  return [...WEEK_DAYS.slice(place), ...WEEK_DAYS.slice(0, place)]
}

export function readDayHours(
  weekHours: WeekHours,
  day: WeekDay,
): readonly OpenHours[] {
  return weekHours[day] ?? []
}

export function readOpenMinutes({ opens, closes }: OpenHours): OpenMinutes {
  const opensAt = readClockTime(opens) ?? 0
  const closesAt = readClockTime(closes) ?? 0
  const isSameTime = opensAt == closesAt
  const closesAfterMidnight = closesAt < opensAt
  const isWholeDay = isSameTime && opensAt == 0

  if (closesAfterMidnight || isWholeDay) {
    return { opensAt, closesAt: closesAt + MINUTES_IN_DAY }
  }

  return { opensAt, closesAt }
}

export function isWholeDay(hours: OpenHours): boolean {
  const { opensAt, closesAt } = readOpenMinutes(hours)

  return closesAt - opensAt == MINUTES_IN_DAY
}

// Closing at midnight itself still belongs to the day.
export function closesOnNextDay(hours: OpenHours): boolean {
  return readOpenMinutes(hours).closesAt > MINUTES_IN_DAY
}

export function sortHours(
  dayHours: readonly OpenHours[],
): readonly OpenHours[] {
  return [...dayHours].sort(function comesFirst(first, second) {
    return readOpenMinutes(first).opensAt - readOpenMinutes(second).opensAt
  })
}

export function findNextDay(day: WeekDay): WeekDay {
  const [, nextDay = day] = listDaysFrom(day)

  return nextDay
}

export function findDayBefore(day: WeekDay): WeekDay {
  return listDaysFrom(day).at(-1) ?? day
}

// One answer for each of the day's hours, in the same order.
export function listHoursProblems(
  weekHours: WeekHours,
  day: WeekDay,
): readonly (HoursProblem | null)[] {
  const dayHours = readDayHours(weekHours, day)
  const nextDayHours = readDayHours(weekHours, findNextDay(day))

  return dayHours.map(function findProblem(hours, place) {
    const otherHours = dayHours.toSpliced(place, 1)

    if (hasNoLength(hours)) {
      return 'same-time'
    }

    if (sharesTime(hours, otherHours)) {
      return 'overlap'
    }

    if (runsIntoNextDay(hours, nextDayHours)) {
      return 'runs-into-next-day'
    }

    return null
  })
}

// Ask this before you save the week.
export function hasHoursProblem(weekHours: WeekHours): boolean {
  return WEEK_DAYS.some(function hasProblem(day) {
    return listHoursProblems(weekHours, day).some(function isProblem(problem) {
      return problem != null
    })
  })
}

function hasNoLength(hours: OpenHours): boolean {
  const { opensAt, closesAt } = readOpenMinutes(hours)

  return opensAt == closesAt
}

function sharesTime(
  hours: OpenHours,
  otherHours: readonly OpenHours[],
): boolean {
  const minutes = readOpenMinutes(hours)

  return otherHours.some(function isShared(other) {
    const otherMinutes = readOpenMinutes(other)

    return (
      minutes.opensAt < otherMinutes.closesAt &&
      otherMinutes.opensAt < minutes.closesAt
    )
  })
}

function runsIntoNextDay(
  hours: OpenHours,
  nextDayHours: readonly OpenHours[],
): boolean {
  const closesAtNextDay = readOpenMinutes(hours).closesAt - MINUTES_IN_DAY

  return nextDayHours.some(function hasOpenedBefore(nextHours) {
    return readOpenMinutes(nextHours).opensAt < closesAtNextDay
  })
}

// The hours a day gets when it opens and has none from before.
export function listStartingHours(): readonly OpenHours[] {
  return [USUAL_HOURS]
}

// An hour after the last ones, or null when the day has no room left.
export function suggestMoreHours(
  dayHours: readonly OpenHours[],
): OpenHours | null {
  const closingMinutes = dayHours.map(function readClosing(hours) {
    return readOpenMinutes(hours).closesAt
  })
  const opensAt = Math.max(...closingMinutes) + PAUSE_BETWEEN_HOURS

  if (opensAt >= MINUTES_IN_DAY) {
    return null
  }

  const closesAt = Math.min(opensAt + LENGTH_OF_ADDED_HOURS, MINUTES_IN_DAY)

  return {
    opens: writeClockTime(opensAt),
    closes: writeClockTime(closesAt % MINUTES_IN_DAY),
  }
}

export function copyDayHours(
  weekHours: WeekHours,
  copiedDay: WeekDay,
  otherDays: readonly WeekDay[],
): WeekHours {
  const copiedHours = readDayHours(weekHours, copiedDay)
  const nextWeekHours = { ...weekHours }

  for (const otherDay of otherDays) {
    nextWeekHours[otherDay] = copiedHours
  }

  return nextWeekHours
}

// What a customer wants to know: open until when, or closed until when.
export function readOpenStatus(
  weekHours: WeekHours,
  now: WeekMoment,
): OpenStatus {
  const openHours = listHoursOfWeek(weekHours)
  const nowInWeek = toMinuteOfWeek(now)
  const hoursNow = openHours.find(function isOpenNow({ opensAt, closesAt }) {
    return countMinutesAhead(opensAt, nowInWeek) < closesAt - opensAt
  })

  if (hoursNow != null) {
    return readClosing(openHours, hoursNow, nowInWeek)
  }

  const waits = openHours.map(function readWait({ opensAt }) {
    return countMinutesAhead(nowInWeek, opensAt)
  })

  if (waits.length == 0) {
    return { kind: 'always-closed' }
  }

  const shortestWait = Math.min(...waits)

  return {
    kind: 'closed',
    opens: toWeekMoment(nowInWeek + shortestWait),
    isToday: now.minute + shortestWait < MINUTES_IN_DAY,
  }
}

// Hours that go on where others end count as one: until 00:00 and from 00:00.
function readClosing(
  openHours: readonly OpenMinutes[],
  hoursNow: OpenMinutes,
  nowInWeek: number,
): OpenStatus {
  const minutesOpen = countMinutesAhead(hoursNow.opensAt, nowInWeek)
  let minutesLeft = hoursNow.closesAt - hoursNow.opensAt - minutesOpen

  while (minutesLeft < MINUTES_IN_WEEK) {
    const closingMinute = nowInWeek + minutesLeft
    const nextHours = openHours.find(function goesOn({ opensAt }) {
      return countMinutesAhead(closingMinute, opensAt) == 0
    })

    if (nextHours == null) {
      return {
        kind: 'open',
        closes: toWeekMoment(closingMinute),
        isWithinOneDay: minutesLeft < MINUTES_IN_DAY,
      }
    }

    minutesLeft += nextHours.closesAt - nextHours.opensAt
  }

  return { kind: 'always-open' }
}

// Counted from Sunday at midnight. Hours without a length open nothing.
function listHoursOfWeek(weekHours: WeekHours): readonly OpenMinutes[] {
  return WEEK_DAYS.flatMap(function listOfDay(day) {
    const startOfDay = toMinuteOfWeek({ day, minute: 0 })
    const realHours = readDayHours(weekHours, day).filter(
      function hasLength(hours) {
        return hasNoLength(hours) == false
      },
    )

    return realHours.map(function moveToDay(hours) {
      const { opensAt, closesAt } = readOpenMinutes(hours)

      return {
        opensAt: startOfDay + opensAt,
        closesAt: startOfDay + closesAt,
      }
    })
  })
}

function toMinuteOfWeek({ day, minute }: WeekMoment): number {
  return WEEK_DAYS.indexOf(day) * MINUTES_IN_DAY + minute
}

function toWeekMoment(minuteOfWeek: number): WeekMoment {
  const minuteInWeek = minuteOfWeek % MINUTES_IN_WEEK
  const place = Math.floor(minuteInWeek / MINUTES_IN_DAY)

  return {
    day: WEEK_DAYS[place] ?? 'sunday',
    minute: minuteInWeek % MINUTES_IN_DAY,
  }
}

// Saturday night is followed by Sunday morning.
function countMinutesAhead(from: number, to: number): number {
  const distance = (to - from) % MINUTES_IN_WEEK

  return (distance + MINUTES_IN_WEEK) % MINUTES_IN_WEEK
}
