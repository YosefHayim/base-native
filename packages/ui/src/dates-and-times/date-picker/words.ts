import type { SharedWords, SomeWords } from '../../design/language'
import type { CalendarWords } from '../calendar/words'
import type { TimePickerWords } from '../time-picker/words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    datePicker: DatePickerWords
  }
}

export interface DatePickerWords extends Pick<SharedWords, 'today'> {
  openCalendar: string
  placeholder: string
  timeLabel: string
  startCaption: string
  endCaption: string
  emptyDay: string
  lastSevenDays: string
  lastThirtyDays: string
  presetCaption: string
  noPreset: string
}

// The words of the calendar and the time inside it, for this picker alone.
export interface InnerWords {
  calendar?: SomeWords<CalendarWords>
  time?: SomeWords<TimePickerWords>
}

export type AllDatePickerWords = DatePickerWords & Required<InnerWords>

export const englishDatePickerWords = {
  openCalendar: 'Open calendar',
  placeholder: 'Pick a day',
  timeLabel: 'Time',
  startCaption: 'Start',
  endCaption: 'End',
  emptyDay: 'No day yet',
  lastSevenDays: 'Last 7 days',
  lastThirtyDays: 'Last 30 days',
  // Only heard, with a screen reader: "Chosen preset, None".
  presetCaption: 'Chosen preset',
  noPreset: 'None',
}
