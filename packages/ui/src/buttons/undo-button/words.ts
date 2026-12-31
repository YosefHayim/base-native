import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    undoButton: UndoButtonWords
  }
}

export interface UndoButtonWords extends Pick<SharedWords, 'undo'> {
  jobDone: string
  secondsToUndo: (seconds: number) => string
  undone: string
}

export const englishUndoButtonWords = {
  jobDone: 'Done',
  // Only heard, with a screen reader.
  secondsToUndo(seconds: number) {
    return `${seconds} seconds to undo`
  },
  undone: 'Undone',
}
