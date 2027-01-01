// The address of each package or page that an answer names.
export type AnswerLinks = Readonly<Record<string, string>>

export interface AnswerPiece {
  // Where the piece starts in the answer.
  start: number
  words: string
  kind: 'plain' | 'code' | 'link'
  address: string
}

const NAME_MARK = '`'

// "Take `Expo UI` or set `levels`" has five pieces. A name between two marks
// becomes a link when the answer knows its address, and code otherwise.
export function readAnswerPieces(
  answer: string,
  links: AnswerLinks,
): AnswerPiece[] {
  const pieces: AnswerPiece[] = []
  let start = 0
  let isName = false

  for (const words of answer.split(NAME_MARK)) {
    const address = links[words] ?? ''

    if (isName && address != '') {
      pieces.push({ start, words, kind: 'link', address })
    } else if (isName) {
      pieces.push({ start, words, kind: 'code', address: '' })
    } else if (words != '') {
      pieces.push({ start, words, kind: 'plain', address: '' })
    }

    start += words.length + NAME_MARK.length
    isName = isName == false
  }

  return pieces
}
