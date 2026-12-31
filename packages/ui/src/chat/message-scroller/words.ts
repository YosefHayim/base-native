// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    messageScroller: MessageScrollerWords
  }
}

export interface MessageScrollerWords {
  goToFirstMessage: string
  goToLatestMessage: string
}

export const englishMessageScrollerWords = {
  // Only heard, with a screen reader.
  goToFirstMessage: 'Go to the first message',
  goToLatestMessage: 'Go to the latest message',
}
