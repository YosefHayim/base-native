import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    treemap: TreemapWords
  }
}

export interface TreemapWords extends Pick<SharedWords, 'back'> {
  tooSmall: string
  empty: string
  // Only heard, with a screen reader.
  partsInside: (count: number) => string
}

export const englishWords = {
  tooSmall: 'Too small for a name',
  empty: 'Nothing to show yet',
  // Only heard, with a screen reader.
  partsInside(count: number) {
    return `${count} parts inside`
  },
}
