import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    inlineCta: InlineCtaWords
  }
}

export interface InlineCtaWords extends Pick<SharedWords, 'tryAgain' | 'undo'> {
  failed: string
  notNow: string
}

export const englishWords = {
  failed: "That didn't work",
  notNow: 'Not now',
}
