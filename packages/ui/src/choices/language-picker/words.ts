import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    languagePicker: LanguagePickerWords
  }
}

// {typed} becomes the words in the search field.
export interface LanguagePickerWords extends Pick<SharedWords, 'back'> {
  title: string
  phoneLanguage: string
  allLanguages: string
  searchLanguages: string
  nothingFound: string
  goOn: string
  leftToRight: string
  rightToLeft: string
}

export const englishLanguagePickerWords = {
  title: 'Choose your language',
  phoneLanguage: 'Language of this phone',
  allLanguages: 'All languages',
  searchLanguages: 'Search languages',
  nothingFound: 'No language found for “{typed}”',
  // Only for a language that comes without its own word for it.
  goOn: 'Continue',
  leftToRight: 'Written from left to right',
  rightToLeft: 'Written from right to left',
}
