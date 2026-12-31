import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

export type ArticleLetterSize = 'small' | 'normal' | 'large' | 'huge'

export interface ArticleWords {
  back: string
  minutesLeft: (minutes: number) => string
  finished: string
  letterSize: string
  letterSizes: Record<ArticleLetterSize, string>
  next: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    articleScreen: ArticleListWords
  }
}

interface ArticleListWords extends Pick<SharedWords, 'back'> {
  minutesLeft: (minutes: number) => string
  finished: string
  letterSize: string
  letterSizeSmall: string
  letterSizeNormal: string
  letterSizeLarge: string
  letterSizeHuge: string
  next: string
}

export const englishArticleScreenWords = {
  minutesLeft(minutes: number) {
    return `${minutes} min left`
  },
  finished: 'Finished',
  next: 'Read next',
  // Only heard, with a screen reader.
  letterSize: 'Letter size',
  letterSizeSmall: 'Small letters',
  letterSizeNormal: 'Normal letters',
  letterSizeLarge: 'Large letters',
  letterSizeHuge: 'Huge letters',
}

// The words of the screen and of each of its areas.
export function useArticleWords(
  passedWords: Partial<ArticleWords> | undefined,
) {
  const { letterSizes: passedLetterSizes, ...passedFlatWords } =
    passedWords ?? {}

  const words = useWords(
    'articleScreen',
    englishArticleScreenWords,
    passedFlatWords,
  )

  const letterSizes: Record<ArticleLetterSize, string> = {
    small: words.letterSizeSmall,
    normal: words.letterSizeNormal,
    large: words.letterSizeLarge,
    huge: words.letterSizeHuge,
    ...passedLetterSizes,
  }

  return { ...words, letterSizes }
}
