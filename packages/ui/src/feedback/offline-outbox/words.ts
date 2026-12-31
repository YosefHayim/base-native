import type { SharedWords } from '../../design/language'

export interface OutboxWords extends Pick<SharedWords, 'tryAgain'> {
  offline: string
  sending: string
  waiting: string
  sent: string
  notSent: string
  nothingToSend: string
  waitingCount: (count: number) => string
  notSentCount: (count: number) => string
  allSent: (count: number) => string
  remove: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    offlineOutbox: OutboxWords
  }
}

export const englishWords = {
  offline: 'Offline',
  sending: 'Sending',
  waiting: 'Waiting',
  sent: 'Sent',
  notSent: 'Not sent',
  nothingToSend: 'Nothing to send',
  waitingCount: function countWaiting(count: number) {
    return `${count} waiting`
  },
  notSentCount: function countFailed(count: number) {
    return `${count} not sent`
  },
  allSent: function countSent(count: number) {
    return `All ${count} sent`
  },
  // Only heard, with a screen reader.
  remove: 'Remove',
}
