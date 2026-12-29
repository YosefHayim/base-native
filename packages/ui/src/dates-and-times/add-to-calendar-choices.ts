import type { AddToCalendarWords } from './add-to-calendar-words'

// 'other' is a file for any calendar, such as Proton or Thunderbird.
export type CalendarChoice =
  'apple' | 'google' | 'outlook' | 'outlook-work' | 'other'

// What a press does: the app opens the calendar of the phone, the person gets a
// file, or a page of that calendar opens.
export type CalendarWay = 'app' | 'file' | 'page'

export type CalendarLogo = 'apple' | 'google' | 'microsoft' | 'none'

export interface ShownCalendar {
  choice: CalendarChoice
  way: CalendarWay
  logo: CalendarLogo
  name: string
  note: string
}

interface CalendarPlace {
  choices: readonly CalendarChoice[]
  system: string
  isHandledByApp: boolean
  canOpenFile: boolean
  words: AddToCalendarWords
}

// Leaves out a calendar that a press couldn't reach, such as Apple's on Android.
export function listShownCalendars({
  choices,
  ...place
}: CalendarPlace): readonly ShownCalendar[] {
  const shownCalendars: ShownCalendar[] = []

  for (const choice of new Set(choices)) {
    const calendar = describeCalendar(choice, place)

    if (calendar != null) {
      shownCalendars.push(calendar)
    }
  }

  return shownCalendars
}

function describeCalendar(
  choice: CalendarChoice,
  {
    system,
    isHandledByApp,
    canOpenFile,
    words,
  }: Omit<CalendarPlace, 'choices'>,
): ShownCalendar | null {
  switch (choice) {
    case 'apple': {
      const apple = { choice, logo: 'apple', name: words.apple } as const

      if (system == 'android' && isHandledByApp) {
        return {
          choice,
          way: 'app',
          logo: 'none',
          name: words.phoneCalendar,
          note: words.opensCalendar,
        }
      }

      if (system == 'android') {
        return null
      }

      if (system != 'web' && isHandledByApp) {
        return { ...apple, way: 'app', note: words.opensCalendar }
      }

      if (canOpenFile) {
        return { ...apple, way: 'file', note: words.opensFile }
      }

      return null
    }

    case 'google':
      return {
        choice,
        way: 'page',
        logo: 'google',
        name: words.google,
        note: words.opensPage,
      }

    case 'outlook':
      return {
        choice,
        way: 'page',
        logo: 'microsoft',
        name: words.outlook,
        note: words.opensPage,
      }

    case 'outlook-work':
      return {
        choice,
        way: 'page',
        logo: 'microsoft',
        name: words.outlookWork,
        note: words.opensPage,
      }

    case 'other': {
      if (canOpenFile == false) {
        return null
      }

      return {
        choice,
        way: 'file',
        logo: 'none',
        name: words.otherCalendar,
        note: words.opensFile,
      }
    }
  }
}
