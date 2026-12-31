// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    dictationButton: DictationWords
  }
}

export interface DictationWords {
  dictate: string
  stopDictating: string
  listening: string
}

export const englishDictationWords = {
  // Only heard, with a screen reader.
  dictate: 'Dictate',
  stopDictating: 'Stop dictating',
  listening: 'Listening',
}
