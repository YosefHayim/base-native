// Words that many controls use, so an app translates them once.
export interface SharedWords {
  cancel: string
  close: string
  copied: string
  copy: string
  search: string
  today: string
}

// Every control adds its own words to this list, in its own file. So the list
// knows the words of the controls you copied, and no others.
export interface WordsOfControls {
  shared: SharedWords
}

export type WordChoices = {
  [Control in keyof WordsOfControls]?: Partial<WordsOfControls[Control]>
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

export const englishSharedWords: SharedWords = {
  cancel: 'Cancel',
  close: 'Close',
  copied: 'Copied',
  copy: 'Copy',
  search: 'Search',
  today: 'Today',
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
