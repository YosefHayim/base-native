import {
  type EditorWriting,
  listLines,
  readWaitingSigns,
} from './text-editors-changes'
import { type LetterLook, readLetters } from './text-editors-letters'
import { type EditorLine, readLine } from './text-editors-line-signs'

// A run of letters in the field that all look the same.
export interface FieldPiece extends LetterLook {
  start: number
  words: string
  isSign: boolean
  isHeading: boolean
  isOnCaretLine: boolean
}

interface WrittenLine {
  line: EditorLine
  shownText: string
  place: number
  isOnCaretLine: boolean
  // An empty pair of signs that waits for words.
  waitingStart: number
  waitingEnd: number
}

const BULLET = '•'
const PLAIN_LOOK: LetterLook = { marks: [], link: null }

// The field shows a round bullet where the Markdown has a dash. Both are one
// letter long, so every place in the field is the same place in the text.
export function showBullets(text: string): string {
  const shownLines = listLines(text).map(function showBullet(line) {
    const { format, indent, isTask } = readLine(line.text)

    if (format != 'bulletList' || isTask) {
      return line.text
    }

    return indent + BULLET + line.text.slice(indent.length + 1)
  })

  return shownLines.join('\n')
}

// Turns what was typed in the field back into Markdown. Everything that wasn't
// touched is taken from the old text, letter by letter.
export function readFieldText(oldText: string, fieldText: string): string {
  const oldShown = showBullets(oldText)
  const mostShared = Math.min(oldShown.length, fieldText.length)
  let sharedStart = 0
  let sharedEnd = 0

  while (
    sharedStart < mostShared &&
    oldShown.charAt(sharedStart) == fieldText.charAt(sharedStart)
  ) {
    sharedStart += 1
  }

  while (
    sharedEnd < mostShared - sharedStart &&
    oldShown.at(-1 - sharedEnd) == fieldText.at(-1 - sharedEnd)
  ) {
    sharedEnd += 1
  }

  const typedEnd = fieldText.length - sharedEnd
  const typed = writeDashes(fieldText).slice(sharedStart, typedEnd)
  const oldEnd = oldText.length - sharedEnd

  return oldText.slice(0, sharedStart) + typed + oldText.slice(oldEnd)
}

export function listFieldPieces(writing: EditorWriting): readonly FieldPiece[] {
  const { text, start, end } = writing
  const shownText = showBullets(text)
  const waitingLength = readWaitingSigns(writing).length
  const pieces: FieldPiece[] = []

  for (const { text: lineText, place } of listLines(text)) {
    const lineEnd = place + lineText.length

    if (place > 0) {
      addPiece(pieces, {
        ...PLAIN_LOOK,
        start: place - 1,
        words: '\n',
        isSign: false,
        isHeading: false,
        isOnCaretLine: false,
      })
    }

    const linePieces = listLinePieces({
      line: readLine(lineText),
      shownText: shownText.slice(place, lineEnd),
      place,
      isOnCaretLine: start <= lineEnd && end >= place,
      waitingStart: start - waitingLength,
      waitingEnd: start + waitingLength,
    })

    for (const piece of linePieces) {
      addPiece(pieces, piece)
    }
  }

  return pieces
}

function listLinePieces(written: WrittenLine): readonly FieldPiece[] {
  const { line, shownText, place, isOnCaretLine } = written
  const isHeading = line.format == 'heading'
  const signLength = line.sign.length
  const pieces: FieldPiece[] = []
  let lastEnd = signLength

  function addSign(from: number, to: number) {
    addPiece(pieces, {
      ...PLAIN_LOOK,
      start: place + from,
      words: shownText.slice(from, to),
      isSign: true,
      isHeading,
      isOnCaretLine,
    })
  }

  addSign(0, signLength)

  for (const letter of readLetters(line.words)) {
    const from = signLength + letter.start
    const to = signLength + letter.end
    const isWaitingSign =
      place + from >= written.waitingStart && place + to <= written.waitingEnd

    // What stands between two letters are signs.
    addSign(lastEnd, from)
    lastEnd = to

    if (letter.picture != null || isWaitingSign) {
      addSign(from, to)
    } else {
      addPiece(pieces, {
        marks: letter.marks,
        link: letter.link,
        start: place + from,
        words: shownText.slice(from, to),
        isSign: false,
        isHeading,
        isOnCaretLine,
      })
    }
  }

  addSign(lastEnd, shownText.length)

  return pieces
}

function addPiece(pieces: FieldPiece[], piece: FieldPiece) {
  const lastPiece = pieces.at(-1)

  if (piece.words == '') {
    return
  }

  if (lastPiece != null && hasSameLook(lastPiece, piece)) {
    lastPiece.words += piece.words
    return
  }

  pieces.push(piece)
}

function hasSameLook(first: FieldPiece, second: FieldPiece): boolean {
  return (
    first.isSign == second.isSign &&
    first.isHeading == second.isHeading &&
    first.isOnCaretLine == second.isOnCaretLine &&
    first.link == second.link &&
    first.marks.join() == second.marks.join()
  )
}

function writeDashes(fieldText: string): string {
  const lines = fieldText.split('\n').map(function writeDash(line) {
    const words = line.trimStart()

    if (words.startsWith(`${BULLET} `) == false) {
      return line
    }

    const indentLength = line.length - words.length

    return `${line.slice(0, indentLength)}-${words.slice(1)}`
  })

  return lines.join('\n')
}
