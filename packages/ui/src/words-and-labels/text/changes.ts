export type ChangeKind = 'same' | 'removed' | 'added'

export interface ChangePiece {
  text: string
  // Only this part of the line is different.
  isChanged: boolean
}

export interface ComparedLine {
  kind: ChangeKind
  // Counted from one. Null where that version has no such line.
  beforeNumber: number | null
  afterNumber: number | null
  pieces: readonly ChangePiece[]
}

export interface LinePair {
  before: ComparedLine | null
  after: ComparedLine | null
}

export interface ComparedPart<Row> {
  isFolded: boolean
  rows: Row[]
}

interface FoldedRows<Row> {
  rows: readonly Row[]
  isUnchanged: (row: Row) => boolean
  linesAround: number
}

interface KeptPart {
  kind: ChangeKind
  text: string
}

interface ChangedBlock {
  removed: ComparedLine[]
  added: ComparedLine[]
}

// A table this big is still made in a moment. Longer changes are shown as one
// text that went and one that came.
const LARGEST_TABLE = 4_000_000
// With less in common, two lines are two texts and not one that changed.
const LEAST_COMMON_SHARE = 0.4

export function compareTexts(before: string, after: string): ComparedLine[] {
  const parts = compareParts(splitIntoLines(before), splitIntoLines(after))
  let beforeNumber = 0
  let afterNumber = 0

  const lines = parts.map(function numberLine({ kind, text }): ComparedLine {
    const pieces = [{ text, isChanged: false }]

    if (kind == 'removed') {
      beforeNumber += 1

      return { kind, beforeNumber, afterNumber: null, pieces }
    }

    if (kind == 'added') {
      afterNumber += 1

      return { kind, beforeNumber: null, afterNumber, pieces }
    }

    beforeNumber += 1
    afterNumber += 1

    return { kind, beforeNumber, afterNumber, pieces }
  })

  return markChangedWords(lines)
}

export function countLines(
  lines: readonly ComparedLine[],
  kind: ChangeKind,
): number {
  const linesOfKind = lines.filter(function isOfKind(line) {
    return line.kind == kind
  })

  return linesOfKind.length
}

export function readLineText({ pieces }: ComparedLine): string {
  const texts = pieces.map(function readText({ text }) {
    return text
  })

  return texts.join('')
}

// For two versions beside each other: what replaced a line stands next to it.
export function pairLines(lines: readonly ComparedLine[]): LinePair[] {
  const pairs: LinePair[] = []
  let block: ChangedBlock = { removed: [], added: [] }

  function closeBlock() {
    pairs.push(...pairBlock(block))
    block = { removed: [], added: [] }
  }

  for (const line of lines) {
    if (line.kind == 'same') {
      closeBlock()
      pairs.push({ before: line, after: line })
      continue
    }

    block[line.kind].push(line)
  }

  closeBlock()

  return pairs
}

export function isSamePair({ before }: LinePair): boolean {
  return before?.kind == 'same'
}

export function isSameLine({ kind }: ComparedLine): boolean {
  return kind == 'same'
}

// Long stretches without a change fold away. A few lines stay around every
// change, so a reader sees where it stands.
export function foldUnchanged<Row>({
  rows,
  isUnchanged,
  linesAround,
}: FoldedRows<Row>): ComparedPart<Row>[] {
  const shownPlaces = new Set<number>()

  for (const [place, row] of rows.entries()) {
    if (isUnchanged(row)) {
      continue
    }

    for (const nearbyPlace of rows.keys()) {
      if (Math.abs(nearbyPlace - place) <= linesAround) {
        shownPlaces.add(nearbyPlace)
      }
    }
  }

  const parts: ComparedPart<Row>[] = []

  for (const [place, row] of rows.entries()) {
    const isFolded = shownPlaces.has(place) == false
    const lastPart = parts.at(-1)

    if (lastPart?.isFolded == isFolded) {
      lastPart.rows.push(row)
      continue
    }

    parts.push({ isFolded, rows: [row] })
  }

  // One line takes as much room as the words that would fold it.
  return parts.map(function showSingleLine(part) {
    return { ...part, isFolded: part.isFolded && part.rows.length > 1 }
  })
}

// Windows ends a line with two signs. That is no change anybody made.
function splitIntoLines(text: string): string[] {
  if (text == '') {
    return []
  }

  return text.replaceAll('\r\n', '\n').split('\n')
}

// The spaces are parts too, so the parts together are the line and a mark ends
// with the word.
function splitIntoWords(line: string): string[] {
  const words = line.split(' ')

  return words.flatMap(function addSpace(word, place) {
    if (place == 0) {
      return [word]
    }

    return [' ', word]
  })
}

// Most of two versions is the same at both ends, and only the middle needs the
// slow comparison.
function compareParts(
  before: readonly string[],
  after: readonly string[],
): KeptPart[] {
  const shortest = Math.min(before.length, after.length)
  let sameStart = 0

  while (sameStart < shortest && before[sameStart] == after[sameStart]) {
    sameStart += 1
  }

  let sameEnd = 0

  while (
    sameEnd < shortest - sameStart &&
    before.at(-1 - sameEnd) == after.at(-1 - sameEnd)
  ) {
    sameEnd += 1
  }

  const beforeMiddle = before.slice(sameStart, before.length - sameEnd)
  const afterMiddle = after.slice(sameStart, after.length - sameEnd)

  return [
    ...nameParts(after.slice(0, sameStart), 'same'),
    ...compareMiddle(beforeMiddle, afterMiddle),
    ...nameParts(after.slice(after.length - sameEnd), 'same'),
  ]
}

function nameParts(texts: readonly string[], kind: ChangeKind): KeptPart[] {
  return texts.map(function namePart(text) {
    return { kind, text }
  })
}

function compareMiddle(
  before: readonly string[],
  after: readonly string[],
): KeptPart[] {
  if (before.length * after.length > LARGEST_TABLE) {
    return [...nameParts(before, 'removed'), ...nameParts(after, 'added')]
  }

  const table = countCommonParts(before, after)
  const parts: KeptPart[] = []
  let beforePlace = 0
  let afterPlace = 0

  while (beforePlace < before.length || afterPlace < after.length) {
    const beforeText = before[beforePlace]
    const afterText = after[afterPlace]

    if (afterText != null && beforeText == afterText) {
      parts.push({ kind: 'same', text: afterText })
      beforePlace += 1
      afterPlace += 1
      continue
    }

    const commonWithoutBefore = table[beforePlace + 1]?.[afterPlace] ?? -1
    const commonWithoutAfter = table[beforePlace]?.[afterPlace + 1] ?? -1

    if (beforeText != null && commonWithoutBefore >= commonWithoutAfter) {
      parts.push({ kind: 'removed', text: beforeText })
      beforePlace += 1
      continue
    }

    if (afterText != null) {
      parts.push({ kind: 'added', text: afterText })
      afterPlace += 1
    }
  }

  return parts
}

// table[4][7] says how many parts the two versions still have in common from
// part 4 of the first one and part 7 of the second one.
function countCommonParts(
  before: readonly string[],
  after: readonly string[],
): Uint32Array[] {
  const table = Array.from({ length: before.length + 1 }, function addRow() {
    return new Uint32Array(after.length + 1)
  })

  const beforeFromLast = [...before.entries()].reverse()
  const afterFromLast = [...after.entries()].reverse()

  for (const [beforePlace, beforeText] of beforeFromLast) {
    const row = table[beforePlace]
    const nextRow = table[beforePlace + 1]

    if (row == null || nextRow == null) {
      continue
    }

    for (const [afterPlace, afterText] of afterFromLast) {
      if (beforeText == afterText) {
        row[afterPlace] = (nextRow[afterPlace + 1] ?? 0) + 1
        continue
      }

      row[afterPlace] = Math.max(
        nextRow[afterPlace] ?? 0,
        row[afterPlace + 1] ?? 0,
      )
    }
  }

  return table
}

// A line that was changed is one that went and one that came. In both of them
// only the words that differ are marked.
function markChangedWords(lines: readonly ComparedLine[]): ComparedLine[] {
  const markedPieces = new Map<ComparedLine, readonly ChangePiece[]>()

  for (const { before, after } of pairLines(lines)) {
    if (before == null || after == null || before == after) {
      continue
    }

    const words = compareParts(
      splitIntoWords(readLineText(before)),
      splitIntoWords(readLineText(after)),
    )

    if (readCommonShare(words) >= LEAST_COMMON_SHARE) {
      markedPieces.set(before, joinWords(words, 'removed'))
      markedPieces.set(after, joinWords(words, 'added'))
    }
  }

  return lines.map(function addMarks(line) {
    return { ...line, pieces: markedPieces.get(line) ?? line.pieces }
  })
}

function readCommonShare(words: readonly KeptPart[]): number {
  let commonLetters = 0
  let allLetters = 0

  for (const { kind, text } of words) {
    const letters = text.trim().length

    allLetters += letters

    if (kind == 'same') {
      commonLetters += letters
    }
  }

  return commonLetters / Math.max(allLetters, 1)
}

// The words of one of the two versions, with neighbors of one kind in one piece.
function joinWords(
  words: readonly KeptPart[],
  changedKind: 'removed' | 'added',
): ChangePiece[] {
  const pieces: ChangePiece[] = []

  for (const { kind, text } of words) {
    if (kind != 'same' && kind != changedKind) {
      continue
    }

    const isChanged = kind == changedKind
    const lastPiece = pieces.at(-1)

    if (lastPiece?.isChanged == isChanged) {
      lastPiece.text += text
      continue
    }

    pieces.push({ text, isChanged })
  }

  return pieces
}

function pairBlock({ removed, added }: ChangedBlock): LinePair[] {
  const length = Math.max(removed.length, added.length)
  const places = Array.from({ length }).keys()

  return Array.from(places, function pairPlace(place) {
    return { before: removed[place] ?? null, after: added[place] ?? null }
  })
}
