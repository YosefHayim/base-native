interface LetterRange {
  from: number
  to: number
}

// Unicode numbers of the letters that are written without spaces between words.
const LETTERS_WITHOUT_SPACES: readonly LetterRange[] = [
  // Thai and Lao.
  { from: 0x0e00, to: 0x0eff },
  // Burmese.
  { from: 0x1000, to: 0x109f },
  // Khmer.
  { from: 0x1780, to: 0x17ff },
  // Japanese syllables.
  { from: 0x3040, to: 0x30ff },
  // Chinese characters, also in Japanese.
  { from: 0x3400, to: 0x9fff },
  // Rare Chinese characters.
  { from: 0x20000, to: 0x323af },
]

// About how many of these letters make a word, for a phone that can't tell.
const LETTERS_PER_WORD = 2

export function countSpokenWords(line: string): number {
  let wordCount = 0

  for (const piece of line.split(' ')) {
    if (piece.trim() != '') {
      wordCount += countWordsInPiece(piece)
    }
  }

  return wordCount
}

function countWordsInPiece(piece: string): number {
  const letters = [...piece].filter(isWrittenWithoutSpaces)

  if (letters.length == 0) {
    return 1
  }

  // Not every phone has it.
  if (typeof Intl.Segmenter != 'function') {
    return Math.ceil(letters.length / LETTERS_PER_WORD)
  }

  const splitter = new Intl.Segmenter(undefined, { granularity: 'word' })
  const parts = Array.from(splitter.segment(piece))
  const words = parts.filter(function isWord({ isWordLike }) {
    return isWordLike == true
  })

  return Math.max(words.length, 1)
}

function isWrittenWithoutSpaces(letter: string): boolean {
  const letterNumber = letter.codePointAt(0) ?? 0

  return LETTERS_WITHOUT_SPACES.some(function hasLetter({ from, to }) {
    return letterNumber >= from && letterNumber <= to
  })
}
