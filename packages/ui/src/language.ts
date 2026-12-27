// Words that mean the same in every control, so an app translates them once.
export interface SharedWords {
  back: string
  cancel: string
  clearSearch: string
  close: string
  copied: string
  copy: string
  done: string
  loading: string
  search: string
  send: string
  today: string
  tryAgain: string
  undo: string
}

// Every control adds its own words to this list, in its own file. So the list
// knows the words of the controls you use, and no others.
export interface WordsOfControls {
  shared: SharedWords
}

// A word that is undefined counts as left out.
export type SomeWords<Words> = {
  [Word in keyof Words]?: Words[Word] | undefined
}

export type WordChoices = {
  [Control in keyof WordsOfControls]?: SomeWords<WordsOfControls[Control]>
}

export type WeekStart = 'sunday' | 'monday' | 'saturday'

export interface LanguageChoices {
  // Such as de-DE. Without one, dates and numbers follow the phone.
  locale?: string
  weekStartsOn?: WeekStart
  // A word that is left out stays English.
  words?: WordChoices
}

export interface Language {
  // What the app wrote. A language inside this one takes over the rest from it.
  choices: LanguageChoices
  locale: string | undefined
  weekStartsOn: WeekStart
  // From the outermost language to the innermost one, which wins.
  wordLists: readonly WordChoices[]
}

export const englishSharedWords = {
  // To the screen before this one.
  back: 'Back',
  cancel: 'Cancel',
  clearSearch: 'Clear search',
  close: 'Close',
  // Shown for a moment after "Copy".
  copied: 'Copied',
  copy: 'Copy',
  // The button that ends something, not a job that is finished.
  done: 'Done',
  loading: 'Loading',
  search: 'Search',
  send: 'Send',
  today: 'Today',
  tryAgain: 'Try again',
  undo: 'Undo',
}

export function createLanguage(choices: LanguageChoices): Language {
  const { locale, weekStartsOn = 'sunday', words = {} } = choices

  return { choices, locale, weekStartsOn, wordLists: [words] }
}

export const defaultLanguage = createLanguage({})

export function joinLanguages(outer: Language, inner: Language): Language {
  const joined = createLanguage({ ...outer.choices, ...inner.choices })

  return { ...joined, wordLists: [...outer.wordLists, ...inner.wordLists] }
}
