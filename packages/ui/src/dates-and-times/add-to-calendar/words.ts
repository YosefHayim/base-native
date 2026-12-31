// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    addToCalendar: AddToCalendarWords
  }
}

export interface AddToCalendarWords {
  addToCalendar: string
  added: string
  opensFile: string
  opensPage: string
  opensCalendar: string
  apple: string
  google: string
  outlook: string
  outlookWork: string
  phoneCalendar: string
  otherCalendar: string
  didNotOpen: (name: string) => string
  noTime: string
}

export const englishAddToCalendarWords = {
  addToCalendar: 'Add to calendar',
  // Only after your app said that the event was saved.
  added: 'Added to calendar',
  // Under the name of a calendar. Nothing is saved yet after the press.
  opensFile: 'Get a file and open it',
  opensPage: 'Save it on the next page',
  opensCalendar: 'Save it on the next screen',
  apple: 'Apple Calendar',
  google: 'Google Calendar',
  outlook: 'Outlook',
  outlookWork: 'Outlook for work',
  phoneCalendar: 'Phone calendar',
  otherCalendar: 'Other calendar',
  didNotOpen(name: string) {
    return `${name} didn't open`
  },
  noTime: 'This event has no valid time yet',
}
