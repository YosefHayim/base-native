// How many words most people read in a minute, on a phone.
const WORDS_PER_MINUTE = 230

export function countWords(texts: readonly string[]): number {
  const words = texts
    .join(' ')
    .split(' ')
    .filter(function hasLetters(word) {
      return word.trim() != ''
    })

  return words.length
}

interface ReadingLeft {
  wordCount: number
  // From 0 at the first word to 1 at the last one.
  readShare: number
}

// Whole minutes, and never 0 before the last word is read.
export function countMinutesLeft({
  wordCount,
  readShare,
}: ReadingLeft): number {
  const wordsLeft = wordCount * (1 - readShare)

  return Math.ceil(wordsLeft / WORDS_PER_MINUTE)
}
