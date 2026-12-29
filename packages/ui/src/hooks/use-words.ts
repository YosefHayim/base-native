import { useMemo } from 'react'
import { useLanguage } from '../design/design-provider'
import {
  englishSharedWords,
  type SharedWords,
  type SomeWords,
  type WordsOfControls,
} from '../design/language'

type ControlName = keyof WordsOfControls

type EnglishWords<Control extends ControlName> = Omit<
  WordsOfControls[Control],
  keyof SharedWords
>

function keepWrittenWords(words: object = {}) {
  const writtenWords = Object.entries(words).filter(function isWritten([
    ,
    word,
  ]) {
    return word != null
  })

  return Object.fromEntries(writtenWords)
}

// The words of one control. Its own words win over the app's, and a word that
// nobody chose is English.
export function useWords<Control extends ControlName>(
  control: Control,
  englishWords: EnglishWords<Control>,
  passedWords?: SomeWords<WordsOfControls[Control]>,
) {
  const { wordLists } = useLanguage()

  return useMemo(
    function joinWords() {
      const words = { ...englishSharedWords, ...englishWords }

      // The innermost list wins with all its words, so a French part of a
      // German app never says a German word that French has.
      for (const wordList of wordLists) {
        const sharedWords = keepWrittenWords(wordList.shared)
        const controlWords = keepWrittenWords(wordList[control])

        Object.assign(words, sharedWords, controlWords)
      }

      Object.assign(words, keepWrittenWords(passedWords))

      return words
    },
    [control, englishWords, passedWords, wordLists],
  )
}

// For a control that has no words but the shared ones, such as "Close".
export function useSharedWords(passedWords?: SomeWords<SharedWords>) {
  return useWords('shared', englishSharedWords, passedWords)
}
