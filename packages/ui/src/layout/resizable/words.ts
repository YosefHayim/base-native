// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    resizable: ResizableWords
  }
}

export interface ResizableWords {
  panelSize: string
  smaller: string
  larger: string
}

// Only heard, with a screen reader.
export const englishWords = {
  panelSize: 'Panel size',
  smaller: 'Smaller panel',
  larger: 'Larger panel',
}
