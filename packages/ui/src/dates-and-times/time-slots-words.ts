import type { SharedWords } from '../design/language'
import type { DayPart } from './time-slots-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    timeSlots: TimeSlotsWords
  }
}

// Words in braces become the real day, time, number or place.
export interface TimeSlotsWords
  extends Pick<SharedWords, 'loading' | 'tryAgain'>,
    Record<DayPart, string> {
  left: string
  fullDay: string
  noTimes: string
  nextFree: string
  earlierFree: string
  nothingFree: string
  timesIn: string
  failed: string
  previousDays: string
  nextDays: string
  days: string
  freeIn: string
  nothingFreeThen: string
  taken: string
}

export const englishTimeSlotsWords = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  left: '{count} left',
  fullDay: 'Every time on this day is taken',
  noTimes: 'No times on this day',
  nextFree: 'Next free on {day}',
  earlierFree: 'Still free on {day}',
  nothingFree: 'Nothing else is free at the moment.',
  timesIn: 'Times in {place}',
  failed: "The times didn't load.",
  // Only heard, with a screen reader.
  previousDays: 'Earlier days',
  nextDays: 'Later days',
  days: 'Days',
  freeIn: '{day}, free: {parts}',
  nothingFreeThen: '{day}, nothing free',
  taken: '{time}, taken',
}
