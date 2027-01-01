import type { ApiRow } from './api-parts'

interface WordOfAScreen {
  notes: string
  defaultValue?: string
}

// Every text of a screen gets its own row under the settings. An app replaces
// only the texts it wants, so none of them is required.
export function describeWords(
  wordsType: string,
  words: Readonly<Record<string, WordOfAScreen>>,
): ApiRow[] {
  return Object.entries(words).map(function describeWord([name, word]) {
    return {
      name: `${wordsType} ${name}`,
      kind: 'string',
      isRequired: false,
      defaultValue: word.defaultValue,
      notes: word.notes,
    }
  })
}
