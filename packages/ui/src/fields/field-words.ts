import { createContext, useContext } from 'react'

interface FieldWords {
  labelWords: string | undefined
  tellLabelWords: (words: string | undefined) => void
}

function ignoreWords() {}

export const SharedFieldWords = createContext<FieldWords>({
  labelWords: undefined,
  tellLabelWords: ignoreWords,
})

// What a screen reader calls a control. In a Field, the words of its label are
// enough. An iPhone can't be sent to them by an id, so the words themselves are
// handed over.
export function useSpokenLabel(ownLabel: string | undefined) {
  const { labelWords } = useContext(SharedFieldWords)

  return ownLabel ?? labelWords
}
