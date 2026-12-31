import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    orderTrackingScreen: OrderTrackingWords
  }
}

// Words in braces become the real name, number or time.
export interface OrderTrackingWords
  extends Pick<SharedWords, 'back' | 'copied' | 'tryAgain'> {
  parcelLoading: string
  refresh: string
  refreshFailed: string
  arrives: string
  arrived: string
  // Instead of arrives, while something needs the person.
  waits: string
  // Said before a date that no longer holds.
  before: string
  place: string
  stopCount: string
  // Instead of the road, when currentStopId isn't one of the stops.
  placeUnknown: string
  updated: string
  offline: string
  offlineSince: string
  call: string
  message: string
  history: string
  order: string
  copyOrderNumber: string
  help: string
  failedTitle: string
  failedLine: string
  failed: string
}

export const englishOrderTrackingScreenWords = {
  refreshFailed: "We couldn't look again. This is what we knew last.",
  arrives: 'Arrives',
  arrived: 'Arrived',
  waits: 'Waits for you',
  stopCount: '{number} of {count}',
  placeUnknown: "We don't know where it is right now",
  updated: 'Updated {time}',
  offline: "You're offline",
  offlineSince: "You're offline. This is from {time}.",
  history: 'The whole way',
  order: 'Order {number}',
  help: 'Something is wrong',
  failedTitle: "We can't show your parcel right now",
  failedLine: 'Check your connection and try again.',
  failed: "That didn't work. Check your connection and try again.",
  // Only heard, with a screen reader.
  parcelLoading: 'Looking for your parcel',
  refresh: 'Look again',
  before: 'It was {date} before',
  place: '{stop}, stop {number} of {count}',
  call: 'Call {name}',
  message: 'Write to {name}',
  copyOrderNumber: 'Copy the order number',
}

export function useTrackingWords(
  passedWords: Partial<OrderTrackingWords> | undefined,
) {
  return useWords(
    'orderTrackingScreen',
    englishOrderTrackingScreenWords,
    passedWords,
  )
}
