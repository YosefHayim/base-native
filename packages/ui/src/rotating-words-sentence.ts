// One word of the sentence, or the place where the words change. A comma or a
// full stop that touches the changing word belongs to the same piece.
export interface SentencePiece {
  id: string
  changes: boolean
  // For the piece that changes: what stands right before and right after it.
  before: string
  after: string
}

// Where a piece begins: its left edge, or its right edge from right to left.
export interface PiecePlace {
  start: number
  top: number
}

interface PieceWay {
  from: PiecePlace | undefined
  to: PiecePlace | undefined
}

export interface PieceMove {
  // Where it starts, seen from where it ends.
  shift: number
  opacity: number
}

interface MeasuredBox {
  x: number
  y: number
  width: number
}

interface EndingWay {
  fromWidth: number
  toWidth: number
  isRightToLeft: boolean
}

interface WordTurn {
  wordIndex: number
  wordCount: number
  isLooping: boolean
}

export const WORD_MARK = '{word}'

const STAYS: PieceMove = { shift: 0, opacity: 1 }

export function splitSentence(sentence: string): SentencePiece[] {
  const texts = sentence.split(' ').filter(function hasLetters(text) {
    return text != ''
  })

  return texts.map(function describePiece(text, position) {
    const [before = '', ...rest] = text.split(WORD_MARK)

    return {
      id: `${position} ${text}`,
      changes: rest.length > 0,
      before,
      after: rest.join(WORD_MARK),
    }
  })
}

export function readPiecePlace(
  { x, y, width }: MeasuredBox,
  isRightToLeft: boolean,
): PiecePlace {
  if (isRightToLeft) {
    return { start: x + width, top: y }
  }

  return { start: x, top: y }
}

// On its own line a piece slides. To another line it would fly through the
// words between them, so there it only appears.
export function planPieceMove({ from, to }: PieceWay): PieceMove {
  if (from == null || to == null) {
    return STAYS
  }

  if (Math.abs(from.top - to.top) > 1) {
    return { shift: 0, opacity: 0 }
  }

  return { shift: from.start - to.start, opacity: 1 }
}

// The comma after the changing word stands where the last word ended.
export function planEndingShift({
  fromWidth,
  toWidth,
  isRightToLeft,
}: EndingWay): number {
  if (isRightToLeft) {
    return toWidth - fromWidth
  }

  return fromWidth - toWidth
}

// Null at the last word of a list that doesn't start over.
export function pickNextWord({
  wordIndex,
  wordCount,
  isLooping,
}: WordTurn): number | null {
  if (wordCount < 2) {
    return null
  }

  const isLastWord = wordIndex >= wordCount - 1

  if (isLastWord && isLooping == false) {
    return null
  }

  if (isLastWord) {
    return 0
  }

  return wordIndex + 1
}

// What a screen reader says once: the sentence with all of its words.
export function writeSpokenSentence(
  sentence: string,
  words: readonly string[],
): string {
  return sentence.split(WORD_MARK).join(words.join(', '))
}
