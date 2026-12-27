import { countDaysBetween } from './event-calendar-times'
import {
  countTaskDays,
  readTaskEnd,
  type TimelineTask,
} from './project-timeline-tasks'

export interface ProjectTimelineLabels {
  zoom: string
  days: string
  weeks: string
  months: string
  today: string
  dayCount: (count: number) => string
  tooEarly: (count: number) => string
  followersTooEarly: (count: number) => string
  moveFollowers: string
  done: (percent: number) => string
  waitsFor: (titles: string) => string
  milestone: string
  showTask: (title: string) => string
  undo: string
  moveEarlier: string
  moveLater: string
  shorten: string
  lengthen: string
  keyboardHint: string
}

export const englishTimelineLabels: ProjectTimelineLabels = {
  zoom: 'Show',
  days: 'Days',
  weeks: 'Weeks',
  months: 'Months',
  today: 'Today',
  dayCount: writeDays,
  tooEarly: writeTooEarly,
  followersTooEarly: writeFollowersTooEarly,
  moveFollowers: 'Move too',
  done: writeDone,
  waitsFor: writeWaitsFor,
  milestone: 'Milestone',
  showTask: writeShowTask,
  undo: 'Undo',
  moveEarlier: 'Move a day earlier',
  moveLater: 'Move a day later',
  shorten: 'Make a day shorter',
  lengthen: 'Make a day longer',
  keyboardHint:
    'The arrow keys move it by a day. With Shift they change its length.',
}

function writeDays(count: number) {
  if (count == 1) {
    return '1 day'
  }

  return `${count} days`
}

function writeTooEarly(count: number) {
  return `${writeDays(count)} too early`
}

function writeFollowersTooEarly(count: number) {
  if (count == 1) {
    return '1 task now begins too early'
  }

  return `${count} tasks now begin too early`
}

function writeDone(percent: number) {
  return `${percent}% done`
}

function writeWaitsFor(titles: string) {
  return `Waits for ${titles}`
}

function writeShowTask(title: string) {
  return `Scroll to ${title}`
}

export type TimelineWriter = ReturnType<typeof createTimelineWriter>

// Without a locale these follow the phone.
export function createTimelineWriter(locale: string | undefined) {
  function writeWith(options: Intl.DateTimeFormatOptions) {
    const formatter = new Intl.DateTimeFormat(locale, options)

    return function writeDay(day: Date) {
      return formatter.format(day)
    }
  }

  const shortDay = writeWith({ month: 'short', day: 'numeric' })

  return {
    shortDay,
    monthAndYear: writeWith({ month: 'long', year: 'numeric' }),
    shortMonth: writeWith({ month: 'short' }),
    year: writeWith({ year: 'numeric' }),
    span: function writeSpan(task: TimelineTask) {
      const end = readTaskEnd(task)

      if (countDaysBetween(task.from, end) == 0) {
        return shortDay(task.from)
      }

      return `${shortDay(task.from)} – ${shortDay(end)}`
    },
  }
}

export function writeSpanWithDays(
  task: TimelineTask,
  writer: TimelineWriter,
  labels: ProjectTimelineLabels,
): string {
  if (task.milestone) {
    return writer.span(task)
  }

  return `${writer.span(task)} · ${labels.dayCount(countTaskDays(task))}`
}
