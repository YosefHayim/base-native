import type { DocumentHit, DocumentPage } from 'touchmade/document-viewer'

import {
  type LeasePart,
  leaseParts,
} from '@/examples/media/document-viewer-lease'

export interface PrintedLine {
  words: string
  start: number
  baseline: number
  width: number
  size: number
  bold: boolean
}

export interface PrintedPage extends DocumentPage {
  lines: readonly PrintedLine[]
  // Where the two names are signed, on the last page only.
  signatureTop: number | null
}

// How a part of the lease is set: its letters, and the air above it.
interface TypeStyle {
  size: number
  leading: number
  spaceAbove: number
  bold: boolean
}

export const PAPER_WIDTH = 595
export const PAPER_HEIGHT = 842
export const PAPER_MARGIN = 76
const TEXT_WIDTH = PAPER_WIDTH - PAPER_MARGIN * 2
const FIRST_LINE = 104
const LAST_LINE = PAPER_HEIGHT - 92
const FACT_START = 104
const SIGNATURE_ROOM = 150

const typeStyles: Record<LeasePart['kind'], TypeStyle> = {
  title: { size: 27, leading: 32, spaceAbove: 0, bold: true },
  party: { size: 13, leading: 20, spaceAbove: 14, bold: false },
  fact: { size: 13, leading: 20, spaceAbove: 6, bold: false },
  heading: { size: 14, leading: 20, spaceAbove: 20, bold: true },
  text: { size: 13, leading: 20, spaceAbove: 7, bold: false },
  signatures: { size: 13, leading: 20, spaceAbove: 26, bold: false },
}

// Prints the lease onto as many pages as it needs, like a real document.
function printLease(parts: readonly LeasePart[]): readonly PrintedPage[] {
  const pages: PrintedPage[] = []
  let lines: PrintedLine[] = []
  let baseline = FIRST_LINE

  function finishPage(signatureTop: number | null) {
    pages.push({
      id: `lease-${pages.length + 1}`,
      width: PAPER_WIDTH,
      height: PAPER_HEIGHT,
      lines,
      signatureTop,
    })
    lines = []
    baseline = FIRST_LINE
  }

  for (const part of parts) {
    const style = typeStyles[part.kind]
    const start = readStart(part)
    const lineWidth = TEXT_WIDTH - (start - PAPER_MARGIN)
    const roomNeeded = readRoomNeeded(part, style)

    if (lines.length > 0) {
      baseline += style.spaceAbove
    }

    if (baseline + roomNeeded > LAST_LINE) {
      finishPage(null)
    }

    if (part.name != null) {
      lines.push(printLine({ words: part.name, baseline, style, bold: true }))
    }

    for (const words of wrapWords(part.words, lineWidth, style.size)) {
      if (baseline > LAST_LINE) {
        finishPage(null)
      }

      lines.push(printLine({ words, start, baseline, style }))
      baseline += style.leading
    }
  }

  finishPage(baseline)

  return pages
}

function readStart(part: LeasePart): number {
  if (part.kind == 'fact') {
    return PAPER_MARGIN + FACT_START
  }

  return PAPER_MARGIN
}

// A heading never stands alone at the foot of a page, and neither do the names.
function readRoomNeeded(part: LeasePart, style: TypeStyle): number {
  if (part.kind == 'heading') {
    return style.leading * 3
  }

  if (part.kind == 'signatures') {
    return SIGNATURE_ROOM
  }

  return 0
}

interface LineToPrint {
  words: string
  start?: number
  baseline: number
  style: TypeStyle
  bold?: boolean
}

function printLine({
  words,
  start = PAPER_MARGIN,
  baseline,
  style,
  bold = style.bold,
}: LineToPrint): PrintedLine {
  let width = measureWords(words, style.size)

  if (bold) {
    width *= BOLD_GROWTH
  }

  return { words, start, baseline, width, size: style.size, bold }
}

function wrapWords(text: string, width: number, size: number) {
  const lines: string[] = []
  let line = ''

  for (const word of text.split(' ')) {
    const longerLine = `${line} ${word}`.trim()

    if (measureWords(longerLine, size) > width) {
      lines.push(line)
      line = word
    } else {
      line = longerLine
    }
  }

  lines.push(line)

  return lines
}

// How wide the letters of a book typeface are, in thousandths of their size.
// A PDF package would know this from the file.
const LETTERS_BY_WIDTH = [
  { width: 250, letters: ' .,' },
  { width: 278, letters: 'ijlt:;/' },
  { width: 333, letters: "frI()-'" },
  { width: 389, letters: 'sJ' },
  { width: 444, letters: 'acez' },
  { width: 556, letters: 'PS' },
  { width: 611, letters: 'ELTZ' },
  { width: 667, letters: 'BCR' },
  { width: 722, letters: 'ADGHKNOQUVXYw' },
  { width: 778, letters: 'm' },
  { width: 833, letters: '%' },
  { width: 889, letters: 'M' },
  { width: 944, letters: 'W' },
]
const COMMON_LETTER_WIDTH = 500
const BOLD_GROWTH = 1.02

function measureWords(words: string, size: number): number {
  let width = 0

  for (const letter of words) {
    const group = LETTERS_BY_WIDTH.find(function hasLetter({ letters }) {
      return letters.includes(letter)
    })

    width += group?.width ?? COMMON_LETTER_WIDTH
  }

  return (width / 1000) * size
}

export const leasePages = printLease(leaseParts)

// What a PDF package or your server does: it says where the words stand.
export function findInLease(search: string): readonly DocumentHit[] {
  const searchedWords = search.trim().toLowerCase()
  const hits: DocumentHit[] = []

  if (searchedWords == '') {
    return hits
  }

  for (const [position, page] of leasePages.entries()) {
    for (const line of page.lines) {
      const pieces = line.words.toLowerCase().split(searchedWords)
      let before = ''

      for (const piece of pieces.slice(0, -1)) {
        before += piece

        const wholeWidth = measureWords(line.words, line.size)
        const scale = line.width / wholeWidth
        const beforeWords = line.words.slice(0, before.length)
        const foundWords = line.words.slice(
          before.length,
          before.length + searchedWords.length,
        )
        const across = line.start + measureWords(beforeWords, line.size) * scale

        hits.push({
          id: `${page.id}-${line.baseline}-${before.length}`,
          pageNumber: position + 1,
          place: {
            across: across / PAPER_WIDTH,
            down: (line.baseline - line.size * 0.78) / PAPER_HEIGHT,
            width: (measureWords(foundWords, line.size) * scale) / PAPER_WIDTH,
            height: (line.size * 1.04) / PAPER_HEIGHT,
          },
        })
        before += searchedWords
      }
    }
  }

  return hits
}
