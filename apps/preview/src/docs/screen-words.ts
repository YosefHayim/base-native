import type { ApiRow } from './api-parts'

// Every text of a screen gets its own row under the settings.
export function describeWords(
  wordsType: string,
  notesByWord: Readonly<Record<string, string>>,
): ApiRow[] {
  return Object.entries(notesByWord).map(function describeWord([word, notes]) {
    return { name: `${wordsType} ${word}`, kind: 'string', notes }
  })
}
