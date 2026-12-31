// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    floatingToolbar: FloatingToolbarWords
  }
}

export interface FloatingToolbarWords {
  tools: string
  showTools: string
  moreTools: string
  fewerTools: string
}

export const englishFloatingToolbarWords = {
  // Only heard, with a screen reader.
  tools: 'Tools',
  showTools: 'Show tools',
  moreTools: 'More tools',
  fewerTools: 'Fewer tools',
}
