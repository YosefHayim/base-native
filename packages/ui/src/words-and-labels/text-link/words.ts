// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    textLink: TextLinkWords
  }
}

export interface TextLinkWords {
  leavesApp: string
}

export const englishTextLinkWords = {
  // Only heard, with a screen reader, after the words of the link.
  leavesApp: 'opens outside the app',
}
