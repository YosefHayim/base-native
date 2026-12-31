// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    editableText: EditableTextWords
  }
}

export interface EditableTextWords {
  saving: string
  saved: string
  refused: string
}

export const englishEditableTextWords = {
  refused: 'That could not be saved. Please try again.',
  // Only heard, with a screen reader.
  saving: 'Saving',
  saved: 'Saved',
}
