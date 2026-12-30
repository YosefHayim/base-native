import { LETTERS, MARKS, MARKS_BELOW } from './wall-letters'

export const LONGEST_THANKED_NAME = 24
// Two rows for an accent, seven for the letter and one below it.
const ROWS_OF_LINE = 10
const COLUMNS_BETWEEN_LETTERS = 1
const COLUMNS_OF_SPACE = 3

export interface Wall {
  columns: number
  rows: number
  // One entry for each switch, row after row.
  lit: boolean[]
}

interface Glyph {
  letter: string
  mark: string
}

export function tidyName(typedName: string) {
  const words = typedName.split(' ').filter(function isWord(word) {
    return word != ''
  })

  return words.join(' ').slice(0, LONGEST_THANKED_NAME)
}

// An empty list means that a letter has no drawing.
export function readGlyphs(line: string): Glyph[] {
  const glyphs: Glyph[] = []

  for (const sign of line.normalize('NFD')) {
    const lastGlyph = glyphs.at(-1)

    if (MARKS[sign] != null && lastGlyph != null) {
      lastGlyph.mark = sign
      continue
    }

    let letter = sign.toUpperCase()

    if (letter == "'") {
      letter = '’'
    }

    if (LETTERS[letter] == null) {
      return []
    }

    glyphs.push({ letter, mark: '' })
  }

  return glyphs
}

function isHebrew({ letter }: Glyph) {
  return letter >= 'א' && letter <= 'ת'
}

// The wall fills from the left, so Hebrew is turned round. Numbers and Latin
// words inside it keep their own direction.
export function orderForWall(glyphs: Glyph[]) {
  if (glyphs.some(isHebrew) == false) {
    return glyphs
  }

  const ordered: Glyph[] = []
  let leftToRightRun: Glyph[] = []

  for (const glyph of glyphs.toReversed()) {
    if (isHebrew(glyph) || glyph.letter == ' ') {
      ordered.push(...leftToRightRun.toReversed(), glyph)
      leftToRightRun = []
    } else {
      leftToRightRun.push(glyph)
    }
  }

  ordered.push(...leftToRightRun.toReversed())

  return ordered
}

// A narrow letter takes only the columns it lights, so the gaps stay even.
function measureLetter(letter: string) {
  const patterns = (LETTERS[letter] ?? '').split(' ')
  const litColumns = [0, 1, 2, 3, 4].filter(function isLit(column) {
    return patterns.some(function hasDot(pattern) {
      return pattern[column] == '#'
    })
  })
  const firstLit = litColumns[0]
  const lastLit = litColumns.at(-1)

  if (firstLit == null || lastLit == null) {
    return { patterns, blankColumns: 0, width: COLUMNS_OF_SPACE }
  }

  return { patterns, blankColumns: firstLit, width: lastLit - firstLit + 1 }
}

function countColumns(line: string) {
  let columns = -COLUMNS_BETWEEN_LETTERS

  for (const glyph of readGlyphs(line)) {
    const { width } = measureLetter(glyph.letter)
    columns += width + COLUMNS_BETWEEN_LETTERS
  }

  return columns
}

// A line that is too wide breaks at the space nearest to its middle.
function breakLine(line: string, columns: number): string[] {
  if (countColumns(line) <= columns - 2) {
    return [line]
  }

  const words = line.split(' ')

  // A double name joined by a hyphen breaks after it.
  if (words.length == 1) {
    const [start = '', ...rest] = line.split('-')

    if (rest.length == 0) {
      return [line]
    }

    return [`${start}-`, rest.join('-')]
  }

  const half = Math.ceil(words.length / 2)
  const first = words.slice(0, half).join(' ')
  const second = words.slice(half).join(' ')

  return [first, second]
}

interface WallWish {
  name: string
  columns: number
  rows: number
}

export function composeWall({ name, columns, rows }: WallWish): Wall {
  const lines = breakLine('THANK YOU', columns)
  const thankedName = tidyName(name)

  if (thankedName != '' && readGlyphs(thankedName).length > 0) {
    lines.push(...breakLine(thankedName, columns))
  }

  // Long names get more and therefore smaller switches.
  const widestColumns = Math.max(...lines.map(countColumns)) + 4
  const wallColumns = Math.max(columns, widestColumns)
  const wallRows = Math.max(rows, lines.length * ROWS_OF_LINE + 1)
  const lit: boolean[] = Array(wallColumns * wallRows).fill(false)
  const firstRow = Math.floor((wallRows - lines.length * ROWS_OF_LINE) / 2)

  function light(column: number, row: number, pattern: string) {
    for (const [step, dot] of [...pattern].entries()) {
      if (dot == '#') {
        lit[row * wallColumns + column + step] = true
      }
    }
  }

  for (const [lineNumber, line] of lines.entries()) {
    const glyphs = orderForWall(readGlyphs(line))
    const lineTop = firstRow + lineNumber * ROWS_OF_LINE
    let nextColumn = Math.floor((wallColumns - countColumns(line)) / 2)

    for (const glyph of glyphs) {
      const { patterns, blankColumns, width } = measureLetter(glyph.letter)
      // Where the five columns of the drawing start, its mark's too.
      const column = nextColumn - blankColumns
      nextColumn += width + COLUMNS_BETWEEN_LETTERS

      for (const [step, pattern] of patterns.entries()) {
        light(column, lineTop + 2 + step, pattern)
      }

      const markRows = MARKS[glyph.mark] ?? []
      let markTop = lineTop

      if (MARKS_BELOW.includes(glyph.mark)) {
        markTop = lineTop + 9
      }

      for (const [step, pattern] of markRows.entries()) {
        light(column, markTop + step, pattern)
      }
    }
  }

  return { columns: wallColumns, rows: wallRows, lit }
}
