import type { SharedWords } from '../design/language'
import {
  type CalendarEvent,
  countDaysBetween,
  isDayLong,
  readLastDay,
} from './event-calendar-times'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    eventCalendar: EventCalendarLabels
  }
}

export interface EventCalendarLabels
  extends Pick<SharedWords, 'today' | 'undo'> {
  month: string
  week: string
  day: string
  previous: string
  next: string
  allDay: string
  more: (count: number) => string
  events: (count: number) => string
  nothing: string
  add: string
  end: string
  moveEarlier: string
  moveLater: string
  moveDayBefore: string
  moveDayAfter: string
  shorten: string
  lengthen: string
  keyboardHint: string
}

export const englishEventCalendarWords = {
  month: 'Month',
  week: 'Week',
  day: 'Day',
  allDay: 'All day',
  more: function writeMore(count: number) {
    return `${count} more`
  },
  nothing: 'Nothing planned',
  add: 'New event',
  // Only heard, with a screen reader.
  end: 'End',
  keyboardHint: 'The arrow keys move it. With Shift they change its length.',
  previous: 'Back',
  next: 'Forward',
  events: function writeEventCount(count: number) {
    if (count == 1) {
      return '1 event'
    }

    return `${count} events`
  },
  moveEarlier: 'Move earlier',
  moveLater: 'Move later',
  moveDayBefore: 'Move to the day before',
  moveDayAfter: 'Move to the day after',
  shorten: 'Make shorter',
  lengthen: 'Make longer',
}

export type CalendarWriter = ReturnType<typeof createCalendarWriter>

// Writes days and times in one language. Without one it follows the phone.
export function createCalendarWriter(locale: string | undefined) {
  function writeWith(options: Intl.DateTimeFormatOptions) {
    const formatter = new Intl.DateTimeFormat(locale, options)

    return function writeTime(time: Date) {
      return formatter.format(time)
    }
  }

  const time = writeWith({ hour: 'numeric', minute: '2-digit' })
  const shortDay = writeWith({
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

  // Without AM or PM, for the narrow strip beside the hours.
  function shortTime(day: Date) {
    const parts = new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
    }).formatToParts(day)

    return parts
      .filter(function isNumber({ type, value }) {
        return type != 'dayPeriod' && value.trim() != ''
      })
      .map(function readPart(part) {
        return part.value
      })
      .join('')
  }

  // Such as "10:00 AM – 11:30 AM", or the days of a longer event.
  function span(event: CalendarEvent) {
    const lastDay = readLastDay(event)

    if (isDayLong(event) == false) {
      return `${time(event.from)} – ${time(event.to)}`
    }

    if (countDaysBetween(event.from, lastDay) == 0) {
      return shortDay(event.from)
    }

    return `${shortDay(event.from)} – ${shortDay(lastDay)}`
  }

  function spanWithDay(event: CalendarEvent) {
    if (isDayLong(event)) {
      return span(event)
    }

    return `${shortDay(event.from)}, ${span(event)}`
  }

  // Everything a screen reader says about an event.
  function eventWords(event: CalendarEvent) {
    return [
      event.title,
      spanWithDay(event),
      event.calendar?.name,
      event.description,
    ]
      .filter(function isSaid(words) {
        return words != null && words != ''
      })
      .join(', ')
  }

  return {
    eventWords,
    time,
    shortTime,
    shortDay,
    span,
    spanWithDay,
    hour: writeWith({ hour: 'numeric' }),
    weekday: writeWith({ weekday: 'short' }),
    narrowWeekday: writeWith({ weekday: 'narrow' }),
    longDay: writeWith({ weekday: 'long', month: 'long', day: 'numeric' }),
    monthAndYear: writeWith({ month: 'long', year: 'numeric' }),
    shortMonthAndYear: writeWith({ month: 'short', year: 'numeric' }),
  }
}
