import type { SharedWords } from '../../design/language'

export interface ShapeLoaderWords extends Pick<SharedWords, 'loading'> {
  finished: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    shapeLoader: ShapeLoaderWords
  }
}

export const englishWords = {
  finished: 'Done',
}
