import {
  englishSharedWords,
  type SharedWords,
  type WordsOfControls,
} from './language'
import { useLanguage } from './theme-provider'

type ControlName = keyof WordsOfControls

type EnglishWords<Control extends ControlName> = Omit<
  WordsOfControls[Control],
  keyof SharedWords
>

// A control passes on its props, and those that nobody wrote are undefined.
type OwnWords<Control extends ControlName> = {
  [Word in keyof WordsOfControls[Control]]?:
    | WordsOfControls[Control][Word]
    | undefined
}

// The words of one control. Its own words win over the app's, and a word that
// nobody chose is English.
export function useWords<Control extends ControlName>(
  control: Control,
  englishWords: EnglishWords<Control>,
  ownWords: OwnWords<Control> = {},
) {
  const { wordLists } = useLanguage()
  const words = { ...englishSharedWords, ...englishWords }

  for (const wordList of wordLists) {
    Object.assign(words, wordList.shared, wordList[control])
  }

  for (const [name, ownWord] of Object.entries(ownWords)) {
    if (ownWord != null) {
      Object.assign(words, { [name]: ownWord })
    }
  }

  return words
}

// For a control that has no words but the shared ones, such as "Close".
export function useSharedWords(ownWords?: OwnWords<'shared'>) {
  return useWords('shared', {}, ownWords)
}
