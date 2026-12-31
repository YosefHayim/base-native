import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    successScreen: SuccessWords
  }
}

export interface SuccessWords extends Pick<SharedWords, 'done' | 'copied'> {
  more: string
  copyValue: (label: string) => string
}

const englishWords = {
  more: 'See the details',
  // Only heard, with a screen reader.
  copyValue(label: string) {
    return `Copy: ${label}`
  },
}

// The words of the screen and of each of its areas.
export function useSuccessWords(
  passedWords: Partial<SuccessWords> | undefined,
) {
  return useWords('successScreen', englishWords, passedWords)
}
