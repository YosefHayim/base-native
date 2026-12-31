const LINES_AROUND_A_CHANGE = 3
const MOST_WORDS_TO_COMPARE = 1000

/**
 * @typedef {'same' | 'removed' | 'added'} LineChange
 */

/**
 * @typedef {object} ComparedPiece
 * @property {LineChange} change
 * @property {string} text
 */

/**
 * @typedef {object} LinePart
 * @property {string} text
 * @property {boolean} isChanged
 */

/**
 * @typedef {ComparedPiece & { parts: LinePart[] }} ComparedLine
 */

/**
 * @typedef {object} ChangedBlock
 * @property {number} firstLine
 * @property {ComparedLine[]} lines
 */

// The lines of two files as one list: { change, text, parts }. A change is 'same',
// 'removed' (only in the first file) or 'added' (only in the second). The parts
// are the text again, and say which words of the line are different.
/**
 * @param {string} firstContent
 * @param {string} secondContent
 */
export function compareLines(firstContent, secondContent) {
  const firstLines = splitLines(firstContent)
  const secondLines = splitLines(secondContent)
  const lines = comparePieces(firstLines, secondLines)

  return markChangedWords(lines)
}

// Compares two lists of texts: the lines of a file, or the words of a line.
/**
 * @param {readonly string[]} firstPieces
 * @param {readonly string[]} secondPieces
 */
function comparePieces(firstPieces, secondPieces) {
  const sameAfter = countSamePiecesAfter(firstPieces, secondPieces)

  /** @type {ComparedPiece[]} */
  const pieces = []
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
/** @param {string} content */
function splitLines(content) {
  return content.replaceAll('\r\n', '\n').split('\n')
}

// sameAfter[first][second] is how many pieces the rest of both lists can share,
// from these two on. It is filled from the end to the start.
/**
 * @param {readonly string[]} firstPieces
 * @param {readonly string[]} secondPieces
 */
function countSamePiecesAfter(firstPieces, secondPieces) {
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
/** @param {readonly ComparedPiece[]} lines */
function markChangedWords(lines) {
  const markedLines = lines.map(function addWholeText(line) {
    return { ...line, parts: [{ text: line.text, isChanged: false }] }
  })

  /** @type {ComparedLine[]} */
  let removedLines = []
  /** @type {ComparedLine[]} */
  let addedLines = []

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

/**
 * @param {readonly ComparedLine[]} removedLines
 * @param {readonly ComparedLine[]} addedLines
 */
function markPairs(removedLines, addedLines) {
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

/**
 * @param {object} pair
 * @param {ComparedLine} pair.removedLine
 * @param {ComparedLine} pair.addedLine
 * @param {readonly string[]} pair.removedWords
 * @param {readonly string[]} pair.addedWords
 */
function markWordsOfPair({ removedLine, addedLine, removedWords, addedWords }) {
  const words = comparePieces(removedWords, addedWords)

  // Two lines without a word in common are two lines, and not one that changed.
  if (words.some(isSharedWord)) {
    removedLine.parts = listParts(words, 'removed')
    addedLine.parts = listParts(words, 'added')
  }
}

/** @param {ComparedPiece} word */
function isSharedWord({ change, text }) {
  return change == 'same' && isPartOfWord(text.charAt(0))
}

/**
 * @param {readonly ComparedPiece[]} words
 * @param {LineChange} change
 */
function listParts(words, change) {
  return words
    .filter(function isInThisLine(word) {
      return word.change == 'same' || word.change == change
    })
    .map(function describePart(word) {
      return { text: word.text, isChanged: word.change != 'same' }
    })
}

/** @param {string} sign */
function isPartOfWord(sign) {
  const isLetter = sign.toLowerCase() != sign.toUpperCase()
  const isDigit = '0123456789'.includes(sign)

  return isLetter || isDigit || sign == '_'
}

// "height: 56," becomes "height", ":", " ", "56" and ",".
/** @param {string} text */
function splitWords(text) {
  /** @type {string[]} */
  const words = []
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
/** @param {readonly ComparedLine[]} lines */
export function listChangedBlocks(lines) {
  /** @type {ChangedBlock[]} */
  const blocks = []
  let lineNumber = 1
  /** @type {number | null} */
  let lastShown = null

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

/**
 * @param {readonly ComparedLine[]} lines
 * @param {number} position
 */
function isNearAChange(lines, position) {
  const start = Math.max(0, position - LINES_AROUND_A_CHANGE)
  const linesAround = lines.slice(start, position + LINES_AROUND_A_CHANGE + 1)

  return linesAround.some(function isChanged({ change }) {
    return change != 'same'
  })
}
