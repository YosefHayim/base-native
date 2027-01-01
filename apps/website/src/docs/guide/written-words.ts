export interface WrittenPiece {
  // Where the piece starts in the sentence.
  start: number
  letters: string
  isCode: boolean
}

const CODE_MARK = '`'

// "Open `button.tsx` and save" becomes three pieces, the middle one is code.
export function readWrittenPieces(sentence: string): WrittenPiece[] {
  let start = 0
  let isCode = false
  const pieces: WrittenPiece[] = []

  for (const letters of sentence.split(CODE_MARK)) {
    if (letters != '') {
      pieces.push({ start, letters, isCode })
    }

    start += letters.length + CODE_MARK.length
    isCode = isCode == false
  }

  return pieces
}
