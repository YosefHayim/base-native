import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    sectionFooter: SectionFooterWords
  }
}

export interface SectionFooterWords
  extends Pick<SharedWords, 'undo' | 'tryAgain'> {
  changes: (count: number) => string
  save: string
  saved: string
  notSaved: string
  undoAll: string
  undoChange: (label: string) => string
}

export const englishWords = {
  changes(count: number) {
    if (count == 1) {
      return '1 change'
    }

    return `${count} changes`
  },
  save: 'Save',
  saved: 'Saved',
  notSaved: 'Not saved, please try again',
  // Only heard, with a screen reader.
  undoAll: 'Undo all changes',
  undoChange(label: string) {
    return `Undo ${label}`
  },
}
