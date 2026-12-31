import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    memoryShelf: MemoryShelfWords
  }
}

export interface MemoryShelfWords extends Pick<SharedWords, 'close' | 'undo'> {
  pauseAll: string
  resumeAll: string
  save: string
  pause: string
  resume: string
  remove: string
  removed: string
  paused: string
  newMemory: string
  nothingRemembered: string
  unsaved: string
  changedTo: string
  discard: string
  rememberedField: string
}

export const englishMemoryShelfWords = {
  pauseAll: 'Pause all',
  resumeAll: 'Use again',
  save: 'Save',
  pause: 'Pause',
  resume: 'Use again',
  remove: 'Throw away',
  removed: 'Thrown away',
  paused: 'Paused',
  newMemory: 'New',
  nothingRemembered: 'Nothing is remembered yet.',
  unsaved: 'Not saved',
  changedTo: 'Changed to',
  discard: 'Discard',
  // Only heard, with a screen reader.
  rememberedField: 'What is remembered',
}
