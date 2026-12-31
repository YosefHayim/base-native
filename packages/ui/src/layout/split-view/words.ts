import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    splitView: SplitViewWords
  }
}

export interface SplitViewWords extends Pick<SharedWords, 'back'> {
  nothingChosen: string
  // With {list}, the name of the list.
  backTo: string
  divider: string
  narrower: string
  wider: string
}

export const englishSplitViewWords = {
  nothingChosen: 'Choose something from the list',
  // Only heard, with a screen reader.
  backTo: 'Back to {list}',
  divider: 'Width of the list',
  narrower: 'Narrower list',
  wider: 'Wider list',
}
