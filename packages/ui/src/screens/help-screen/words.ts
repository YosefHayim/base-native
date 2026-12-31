import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    helpScreen: HelpWords
  }
}

export interface HelpWords
  extends Pick<SharedWords, 'back' | 'search' | 'clearSearch'> {
  title: string
  answers: (count: number) => string
  noAnswers: (search: string) => string
  noAnswersLine: string
  didItHelp: string
  yes: string
  no: string
  helped: string
  // Leads to the button at the bottom of the screen.
  didNotHelp: string
  contact: string
  // What goes along with the message, so nobody starts over.
  passOnSearch: (search: string) => string
  passOnAnswers: (count: number) => string
  passOnBoth: (search: string, count: number) => string
}

export const englishHelpScreenWords = {
  title: 'How can we help?',
  answers: function writeAnswers(count: number) {
    if (count == 1) {
      return '1 answer'
    }

    return `${count} answers`
  },
  noAnswers: function writeNoAnswers(search: string) {
    return `Nothing about “${search}” yet`
  },
  noAnswersLine: 'Try another word, or ask us. A person reads every message.',
  didItHelp: 'Did this help?',
  yes: 'Yes',
  no: 'No',
  helped: 'Good to hear',
  didNotHelp: "Then write to us, and we'll look at it together",
  contact: 'Write to us',
  passOnSearch: function writeSearch(search: string) {
    return `We'll see that you looked for “${search}”`
  },
  passOnAnswers: function writeAnswersRead(count: number) {
    if (count == 1) {
      return "We'll see which answer you read"
    }

    return `We'll see which ${count} answers you read`
  },
  passOnBoth: function writeBoth(search: string, count: number) {
    if (count == 1) {
      return `We'll see “${search}” and the answer you read`
    }

    return `We'll see “${search}” and the ${count} answers you read`
  },
}

// The words of the screen and of each of its areas.
export function useHelpWords(passedWords: Partial<HelpWords> | undefined) {
  return useWords('helpScreen', englishHelpScreenWords, passedWords)
}
