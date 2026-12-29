import type { SharedWords } from '../design/language'
import { countDaysBetween } from './event-calendar-times'
import {
  countTaskDays,
  readTaskEnd,
  type TimelineTask,
} from './project-timeline-tasks'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    projectTimeline: ProjectTimelineLabels
  }
}

export interface ProjectTimelineLabels
  extends Pick<SharedWords, 'today' | 'undo'> {
  days: string
  weeks: string
  months: string
  dayCount: (count: number) => string
  tooEarly: (count: number) => string
  followersTooEarly: (count: number) => string
  moveFollowers: string
  percentDone: (percent: number) => string
  waitsFor: (titles: string) => string
  milestone: string
  showTask: (title: string) => string
  moveEarlier: string
  moveLater: string
  shorten: string
  lengthen: string
  keyboardHint: string
}

export const englishProjectTimelineWords = {
  days: 'Days',
  weeks: 'Weeks',
  months: 'Months',
  dayCount: function writeDays(count: number) {
    if (count == 1) {
      return '1 day'
    }

    return `${count} days`
  },
  tooEarly: function writeTooEarly(count: number) {
    if (count == 1) {
      return '1 day too early'
    }

    return `${count} days too early`
  },
  followersTooEarly: function writeFollowersTooEarly(count: number) {
    if (count == 1) {
      return '1 task now begins too early'
    }

    return `${count} tasks now begin too early`
  },
  moveFollowers: 'Move too',
  // Only heard, with a screen reader.
  percentDone: function writePercentDone(percent: number) {
    return `${percent}% done`
  },
  waitsFor: function writeWaitsFor(titles: string) {
    return `Waits for ${titles}`
  },
  milestone: 'Milestone',
  showTask: function writeShowTask(title: string) {
    return `Scroll to ${title}`
  },
  moveEarlier: 'Move a day earlier',
  moveLater: 'Move a day later',
  shorten: 'Make a day shorter',
  lengthen: 'Make a day longer',
  keyboardHint:
    'The arrow keys move it by a day. With Shift they change its length.',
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
