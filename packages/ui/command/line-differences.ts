const LINES_AROUND_A_CHANGE = 3
const MOST_WORDS_TO_COMPARE = 1000

type LineChange = 'same' | 'removed' | 'added'

interface ComparedPiece {
  change: LineChange
  text: string
}

interface LinePart {
  text: string
  isChanged: boolean
}

export interface ComparedLine extends ComparedPiece {
  parts: LinePart[]
}

interface ChangedBlock {
  firstLine: number
  lines: ComparedLine[]
}

// The lines of two files as one list: { change, text, parts }. A change is 'same',
// 'removed' (only in the first file) or 'added' (only in the second). The parts
// are the text again, and say which words of the line are different.
export function compareLines(firstContent: string, secondContent: string) {
  const firstLines = splitLines(firstContent)
  const secondLines = splitLines(secondContent)
  const lines = comparePieces(firstLines, secondLines)

  return markChangedWords(lines)
}

// Compares two lists of texts: the lines of a file, or the words of a line.
function comparePieces(
  firstPieces: readonly string[],
  secondPieces: readonly string[],
) {
  const sameAfter = countSamePiecesAfter(firstPieces, secondPieces)

  const pieces: ComparedPiece[] = []
  let first = 0
  let second = 0

  while (first < firstPieces.length || second < secondPieces.length) {
    const firstPiece = firstPieces[first]
    const secondPiece = secondPieces[second]
    const isSame = firstPiece != null && firstPiece == secondPiece

    // Leaving out the piece that costs fewer of the same pieces later.
    const isRemoved =
      firstPiece != null &&
      (secondPiece == null ||
        (sameAfter[first + 1]?.[second] ?? 0) >=
          (sameAfter[first]?.[second + 1] ?? 0))

    if (isSame) {
      pieces.push({ change: 'same', text: firstPiece })
      first += 1
      second += 1
    } else if (isRemoved) {
      pieces.push({ change: 'removed', text: firstPiece })
      first += 1
    } else {
      pieces.push({ change: 'added', text: secondPiece ?? '' })
      second += 1
    }
  }

  return pieces
}

// Windows ends its lines in another way, which is no change of a person.
function splitLines(content: string) {
  return content.replaceAll('\r\n', '\n').split('\n')
}

// sameAfter[first][second] is how many pieces the rest of both lists can share,
// from these two on. It is filled from the end to the start.
function countSamePiecesAfter(
  firstPieces: readonly string[],
  secondPieces: readonly string[],
) {
  // After the last piece nothing can be shared.
  let rowBelow = new Uint32Array(secondPieces.length + 1)
  const rowsFromTheEnd = [rowBelow]

  for (const firstPiece of [...firstPieces].reverse()) {
    const row = new Uint32Array(secondPieces.length + 1)

    for (const [second, secondPiece] of [...secondPieces.entries()].reverse()) {
      if (firstPiece == secondPiece) {
        row[second] = (rowBelow[second + 1] ?? 0) + 1
      } else {
        row[second] = Math.max(rowBelow[second] ?? 0, row[second + 1] ?? 0)
      }
    }

    rowsFromTheEnd.push(row)
    rowBelow = row
  }

  return rowsFromTheEnd.reverse()
}

// A line that changed is a removed line and an added one. The first removed line
// belongs to the first added one after it, the second to the second, and so on.
function markChangedWords(lines: readonly ComparedPiece[]) {
  const markedLines = lines.map(function addWholeText(line) {
    return { ...line, parts: [{ text: line.text, isChanged: false }] }
  })

  let removedLines: ComparedLine[] = []
  let addedLines: ComparedLine[] = []

  for (const line of markedLines) {
    if (line.change != 'added' && addedLines.length > 0) {
      markPairs(removedLines, addedLines)
      removedLines = []
      addedLines = []
    }

    if (line.change == 'same') {
      removedLines = []
    } else if (line.change == 'removed') {
      removedLines.push(line)
    } else {
      addedLines.push(line)
    }
  }

  markPairs(removedLines, addedLines)

  return markedLines
}

function markPairs(
  removedLines: readonly ComparedLine[],
  addedLines: readonly ComparedLine[],
) {
  for (const [position, removedLine] of removedLines.entries()) {
    const addedLine = addedLines[position]

    if (addedLine == null) {
      return
    }

    const removedWords = splitWords(removedLine.text)
    const addedWords = splitWords(addedLine.text)
    // The drawing of a flag is one line with thousands of numbers.
    if (removedWords.length + addedWords.length <= MOST_WORDS_TO_COMPARE) {
      markWordsOfPair({ removedLine, addedLine, removedWords, addedWords })
    }
  }
}

interface ChangedPair {
  removedLine: ComparedLine
  addedLine: ComparedLine
  removedWords: readonly string[]
  addedWords: readonly string[]
}

function markWordsOfPair({
  removedLine,
  addedLine,
  removedWords,
  addedWords,
}: ChangedPair) {
  const words = comparePieces(removedWords, addedWords)

  // Two lines without a word in common are two lines, and not one that changed.
  if (words.some(isSharedWord)) {
    removedLine.parts = listParts(words, 'removed')
    addedLine.parts = listParts(words, 'added')
  }
}

function isSharedWord({ change, text }: ComparedPiece) {
  return change == 'same' && isPartOfWord(text.charAt(0))
}

function listParts(words: readonly ComparedPiece[], change: LineChange) {
  return words
    .filter(function isInThisLine(word) {
      return word.change == 'same' || word.change == change
    })
    .map(function describePart(word) {
      return { text: word.text, isChanged: word.change != 'same' }
    })
}

function isPartOfWord(sign: string) {
  const isLetter = sign.toLowerCase() != sign.toUpperCase()
  const isDigit = '0123456789'.includes(sign)

  return isLetter || isDigit || sign == '_'
}

// "height: 56," becomes "height", ":", " ", "56" and ",".
function splitWords(text: string) {
  const words: string[] = []
  let isInsideWord = false

  for (const sign of text) {
    const belongsToWord = isPartOfWord(sign)

    if (belongsToWord && isInsideWord) {
      const wordSoFar = words.pop() ?? ''

      words.push(`${wordSoFar}${sign}`)
    } else {
      words.push(sign)
    }

    isInsideWord = belongsToWord
  }

  return words
}

// Only the changes and three lines around each, in blocks. Every block starts
// with the number of its first line in the first file.
export function listChangedBlocks(lines: readonly ComparedLine[]) {
  const blocks: ChangedBlock[] = []
  let lineNumber = 1
  let lastShown: number | null = null

  for (const [position, line] of lines.entries()) {
    if (isNearAChange(lines, position)) {
      if (lastShown == null || lastShown < position - 1) {
        blocks.push({ firstLine: lineNumber, lines: [] })
      }

      blocks.at(-1)?.lines.push(line)
      lastShown = position
    }

    if (line.change != 'added') {
      lineNumber += 1
    }
  }

  return blocks
}

function isNearAChange(lines: readonly ComparedLine[], position: number) {
  const start = Math.max(0, position - LINES_AROUND_A_CHANGE)
  const linesAround = lines.slice(start, position + LINES_AROUND_A_CHANGE + 1)

  return linesAround.some(function isChanged({ change }) {
    return change != 'same'
  })
}
