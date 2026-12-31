import type { SharedWords } from '../../design/language'

export interface ShareSheetWords
  extends Pick<SharedWords, 'copy' | 'copied' | 'tryAgain'> {
  sending: string
  sent: string
  finished: string
  sentTo: (name: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    shareSheet: ShareSheetWords
  }
}

export const englishShareSheetWords = {
  sending: 'Sending',
  sent: 'Sent',
  finished: 'Done',
  // Only heard, with a screen reader.
  sentTo(name: string) {
    return `Sent to ${name}`
  },
}
