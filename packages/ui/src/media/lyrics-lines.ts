export interface LyricsLine {
  id: string
  text: string
  // In seconds from the start of the song.
  start: number
  // Without an end the line lasts until the next one begins.
  end?: number
  // When each word begins. Without it the time is shared out by word length.
  wordStarts?: number[]
}

export interface LyricsWord {
  text: string
  start: number
  end: number
}

export interface SungRow {
  kind: 'line'
  id: string
  text: string
  start: number
  end: number
  words: LyricsWord[]
}

// A part without singing, long enough to count down.
export interface BreakRow {
  kind: 'break'
  id: string
  start: number
  end: number
}

export type LyricsRow = SungRow | BreakRow

interface TimePart {
  start: number
  end: number
}

export function listRows(lines: readonly LyricsLine[]): LyricsRow[] {
  const rows: LyricsRow[] = []
  let quietSince = 0

  for (const [lineNumber, line] of lines.entries()) {
    if (line.start - quietSince >= SHORTEST_BREAK_SECONDS) {
      rows.push({
        kind: 'break',
        id: `break before ${line.id}`,
        start: quietSince,
        end: line.start,
      })
    }

    const nextStart = lines[lineNumber + 1]?.start
    const end = pickLineEnd(line, nextStart)

    rows.push({
      kind: 'line',
      id: line.id,
      text: line.text,
      start: line.start,
      end,
      words: timeWords(line, end),
    })

    quietSince = end
  }

  return rows
}

function pickLineEnd(line: LyricsLine, nextStart: number | undefined): number {
  if (line.end != null) {
    return line.end
  }

  return nextStart ?? line.start + LAST_LINE_SECONDS
}

function timeWords(line: LyricsLine, end: number): LyricsWord[] {
  const texts = line.text.split(' ')
  const starts = line.wordStarts ?? shareOutTime(texts, line.start, end)

  return texts.map(function timeWord(text, wordNumber) {
    return {
      text,
      start: starts[wordNumber] ?? end,
      end: starts[wordNumber + 1] ?? end,
    }
  })
}

function shareOutTime(
  texts: readonly string[],
  start: number,
  end: number,
): number[] {
  const letterCount = texts.join('').length
  const secondsPerLetter = (end - start) / Math.max(letterCount, 1)
  const starts: number[] = []
  let lettersBefore = 0

  for (const text of texts) {
    starts.push(start + lettersBefore * secondsPerLetter)
    lettersBefore += text.length
  }

  return starts
}

// The row in the middle: the last one that has begun, or the first one before
// the song gets there.
export function findRowNumber(
  rows: readonly LyricsRow[],
  position: number,
): number {
  const lastBegun = rows.findLastIndex(function hasBegun(row) {
    return row.start <= position
  })

  return Math.max(lastBegun, 0)
}

interface RowMiddle {
  rows: readonly LyricsRow[]
  rowId: string | undefined
  heights: ReadonlyMap<string, number>
}

// Counted from the heights, because a browser tells when a row changes its
// height but not when the rows above push it down.
export function findRowMiddle({
  rows,
  rowId,
  heights,
}: RowMiddle): number | null {
  let heightAbove = 0

  for (const row of rows) {
    const height = heights.get(row.id)

    if (height == null) {
      return null
    }

    if (row.id == rowId) {
      return heightAbove + height / 2
    }

    heightAbove += height
  }

  return null
}

export function readSungShare(part: TimePart, position: number): number {
  if (position >= part.end) {
    return 1
  }

  if (position <= part.start) {
    return 0
  }

  return (position - part.start) / (part.end - part.start)
}

interface LetterPlace {
  letterNumber: number
  letterCount: number
  share: number
}

// The light runs through a word with a soft edge, a few letters wide.
export function readLetterLight({
  letterNumber,
  letterCount,
  share,
}: LetterPlace): number {
  const edgePlace = share * (letterCount + SOFT_EDGE_LETTERS)
  const light = (edgePlace - letterNumber) / SOFT_EDGE_LETTERS

  return Math.min(Math.max(light, 0), 1)
}

interface RowDistance {
  rowNumber: number
  activeNumber: number
  isFollowing: boolean
}

// Lines further from the one being sung step back. Somebody who scrolls wants
// to read, so then they are all clear.
export function pickRowLight({
  rowNumber,
  activeNumber,
  isFollowing,
}: RowDistance): number {
  if (rowNumber == activeNumber) {
    return 1
  }

  if (isFollowing == false) {
    return READING_LIGHT
  }

  const distance = Math.abs(rowNumber - activeNumber)

  return Math.max(NEXT_ROW_LIGHT - (distance - 1) * 0.05, FAR_ROW_LIGHT)
}

// The same as a waiting line, so nothing flickers when its turn comes.
export const UNSUNG_LIGHT = 0.46
const NEXT_ROW_LIGHT = UNSUNG_LIGHT

const SHORTEST_BREAK_SECONDS = 5
const LAST_LINE_SECONDS = 4
const SOFT_EDGE_LETTERS = 2.5
const READING_LIGHT = 0.72
const FAR_ROW_LIGHT = 0.38
