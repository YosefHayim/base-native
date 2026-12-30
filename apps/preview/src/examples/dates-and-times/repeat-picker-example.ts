import type { RepeatRule } from 'touchmade/repeat-picker'

export const MONDAY = new Date(2027, 0, 4)
export const LAST_OF_JANUARY = new Date(2027, 0, 31)
export const LAST_FRIDAY = new Date(2027, 0, 29)
export const LEAP_DAY = new Date(2028, 1, 29)

const never = { kind: 'never' } as const

export const everySecondWeek: RepeatRule = {
  unit: 'week',
  interval: 2,
  weekdays: ['monday', 'thursday'],
  weekStartsOn: 'sunday',
  ends: never,
}

export const everyThirdDay: RepeatRule = {
  unit: 'day',
  interval: 3,
  ends: never,
}

export const everyMonthOnDate: RepeatRule = {
  unit: 'month',
  interval: 1,
  on: 'date',
  ends: never,
}

export const everyLastDay: RepeatRule = {
  ...everyMonthOnDate,
  on: 'last-day',
}

export const everyLastFriday: RepeatRule = {
  ...everyMonthOnDate,
  on: 'last-weekday',
}

export const everyLeapDay: RepeatRule = {
  unit: 'year',
  interval: 1,
  on: 'date',
  ends: never,
}

export const sixTimes: RepeatRule = {
  ...everySecondWeek,
  interval: 1,
  ends: { kind: 'count', count: 6 },
}

// The start moved to a later day than the end.
export const endsTooEarly: RepeatRule = {
  ...everySecondWeek,
  interval: 1,
  ends: { kind: 'day', day: new Date(2027, 0, 2) },
}
