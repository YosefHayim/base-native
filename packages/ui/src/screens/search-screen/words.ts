import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The words of the screen and of each of its areas.
export function useSearchWords(passedWords: Partial<SearchWords> | undefined) {
  return useWords('searchScreen', englishSearchScreenWords, passedWords)
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    searchScreen: SearchWords
  }
}

export interface SearchWords
  extends Pick<
    SharedWords,
    'cancel' | 'search' | 'clearSearch' | 'undo' | 'tryAgain'
  > {
  filters: string
  recent: string
  clearRecent: string
  forget: (text: string) => string
  forgotten: string
  ideas: string
  // On an empty start, until there is something recent.
  startTitle: string
  startLine: string
  results: (count: number) => string
  showAll: (count: number) => string
  noResults: (text: string) => string
  // Over the ways that find something.
  waysOn: string
  onlyWords: (text: string) => string
  withoutFilter: (label: string) => string
  withoutFilters: string
  noWays: string
  ask: string
  failed: string
  failedLine: string
  offline: string
  offlineLine: (text: string) => string
}

export const englishSearchScreenWords = {
  recent: 'Recent',
  clearRecent: 'Clear',
  forgotten: 'Removed',
  ideas: 'Good to start with',
  startTitle: 'What are you looking for?',
  startLine: 'One word is enough.',
  results(count: number) {
    if (count == 1) {
      return '1 result'
    }

    return `${count} results`
  },
  showAll(count: number) {
    return `Show all ${count}`
  },
  noResults(text: string) {
    return `Nothing for “${text}”`
  },
  waysOn: 'Closest matches',
  onlyWords(text: string) {
    return `Only “${text}”`
  },
  withoutFilter(label: string) {
    return `Without “${label}”`
  },
  withoutFilters: 'Without filters',
  noWays: 'Try another word, or a shorter one.',
  ask: 'Ask us',
  failed: "The search didn't work",
  failedLine: 'What you typed is still here.',
  offline: "You're offline",
  offlineLine(text: string) {
    return `We'll look for “${text}” as soon as you're back.`
  },
  // Only heard, with a screen reader.
  filters: 'Filters',
  forget(text: string) {
    return `Forget “${text}”`
  },
}
