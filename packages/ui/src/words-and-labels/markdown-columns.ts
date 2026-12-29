import { readPhrases } from './markdown-words'

export interface ColumnWidth {
  // What the longest cell would like to have on one line.
  wished: number
  // What the longest word needs. A narrower column would cut it.
  least: number
}

const SHORT_CELL_LETTERS = 6
const CELL_EDGES = 20
const LETTER_WIDTH_SHARE = 0.62
const NARROWEST_COLUMN = 48
const WIDEST_COLUMN = 260

// Columns grow in steps, so a table that is still arriving rarely moves.
const COLUMN_STEP = 16

export function measureColumns(
  rows: readonly (readonly string[])[],
  letterSize: number,
): ColumnWidth[] {
  const [header = []] = rows

  return header.map(function measureColumn(_, column) {
    const cells = rows.map(function readCell(row) {
      return readShownWords(row[column] ?? '')
    })
    const words = cells.flatMap(function splitLongCell(cell) {
      // A short cell, such as 510 m, stays on one line.
      if (cell.length <= SHORT_CELL_LETTERS) {
        return [cell]
      }

      return cell.split(' ')
    })

    return {
      wished: measureLongest(cells, letterSize),
      least: measureLongest(words, letterSize),
    }
  })
}

function measureLongest(texts: readonly string[], letterSize: number): number {
  const letterCounts = texts.map(function countLetters(text) {
    return text.length
  })
  const longest = Math.max(...letterCounts)
  const width = longest * letterSize * LETTER_WIDTH_SHARE + CELL_EDGES
  const steppedWidth = Math.ceil(width / COLUMN_STEP) * COLUMN_STEP

  return Math.min(Math.max(steppedWidth, NARROWEST_COLUMN), WIDEST_COLUMN)
}

function readShownWords(cell: string): string {
  const shownWords = readPhrases(cell).map(function toWords(phrase) {
    return phrase.words
  })

  return shownWords.join('')
}
