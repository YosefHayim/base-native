interface ValidDays {
  // The first and the last day it works. Without one there is no end that way.
  validFrom?: Date | undefined
  validUntil?: Date | undefined
}

export type DaysAnswer = 'valid' | 'notYet' | 'ended'

// It works until its last day is over, at whatever hour the date was saved.
// Without a day nobody knows, so nothing is refused.
export function readValidDays(
  { validFrom, validUntil }: ValidDays,
  today: Date | null,
): DaysAnswer {
  if (today == null) {
    return 'valid'
  }

  if (validUntil != null && startDay(today) > startDay(validUntil)) {
    return 'ended'
  }

  if (validFrom != null && startDay(today) < startDay(validFrom)) {
    return 'notYet'
  }

  return 'valid'
}

export function isSameDay(day: Date, otherDay: Date): boolean {
  return startDay(day) == startDay(otherDay)
}

// With its year, because one from last year can lie beside one from this year.
export function writeDay(day: Date, locale: string | undefined): string {
  const formatter = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return formatter.format(day)
}

function startDay(day: Date): number {
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate())

  return start.getTime()
}
