import { countSameLetters } from './markdown-words'

export type ColumnSide = 'start' | 'center' | 'end'
export type TaskState = 'open' | 'done'

interface HeadingBlock {
  kind: 'heading'
  level: number
  words: string
}

interface ParagraphBlock {
  kind: 'paragraph'
  words: string
}

interface QuoteBlock {
  kind: 'quote'
  blocks: MarkdownBlock[]
}

export interface ListItem {
  // Which line of the text holds it, so that ticking it can change that line.
  line: number
  task: TaskState | null
  blocks: MarkdownBlock[]
}

export interface ListBlock {
  kind: 'list'
  firstNumber: number | null
  items: ListItem[]
}

export interface CodeSample {
  kind: 'code'
  language: string
  code: string
}

export interface TableBlock {
  kind: 'table'
  sides: ColumnSide[]
  header: string[]
  rows: string[][]
}

interface RuleBlock {
  kind: 'rule'
}

type BlockContent =
  | HeadingBlock
  | ParagraphBlock
  | QuoteBlock
  | ListBlock
  | CodeSample
  | TableBlock
  | RuleBlock

export type MarkdownBlock = BlockContent & {
  firstLine: number
  // The written lines, to know whether a block has changed.
  source: string
}

interface SourceLine {
  text: string
  line: number
}

interface FoundBlock {
  content: BlockContent
  lineCount: number
}

interface ListMarker {
  indent: number
  contentStart: number
  firstNumber: number | null
}

interface FoundItem {
  lines: SourceLine[]
  lineCount: number
}

const DEEPEST_HEADING = 6
const TAB_WIDTH = 4
const FENCES = ['```', '~~~']
const BULLETS = ['-', '*', '+']
const DIGITS = '0123456789'

// A line made only of these may still become a list, a title or a table.
const UNDECIDED_SIGNS = `${DIGITS}#-*+>\`|:_~[]().! \t`

export function readBlocks(text: string, isStreaming = false): MarkdownBlock[] {
  const lines = splitLines(text)
  const readyLines = pickReadyLines(lines, isStreaming)

  return readLines(
    readyLines.map(function toSourceLine(lineText, line) {
      return { text: lineText, line }
    }),
  )
}

export function switchTask(text: string, line: number): string {
  const lines = splitLines(text)
  const taskLine = lines[line]

  if (taskLine == null) {
    return text
  }

  lines[line] = switchTaskSign(taskLine)

  return lines.join('\n')
}

function switchTaskSign(taskLine: string): string {
  const signPlace = taskLine.indexOf('[')
  const isOpen = taskLine.charAt(signPlace + 1) == ' '
  const beforeSign = taskLine.slice(0, signPlace)
  const afterSign = taskLine.slice(signPlace + 3)

  if (isOpen) {
    return `${beforeSign}[x]${afterSign}`
  }

  return `${beforeSign}[ ]${afterSign}`
}

function splitLines(text: string): string[] {
  return text.split('\r\n').join('\n').split('\n')
}

// While the text arrives, a line that could still become something else waits.
function pickReadyLines(lines: string[], isStreaming: boolean): string[] {
  if (isStreaming == false) {
    return lines
  }

  const lastLine = lines.at(-1) ?? ''
  const linesBefore = lines.slice(0, -1)
  const openFence = findOpenFence(linesBefore)

  if (openFence != null) {
    if (lastLine.trim() != '' && openFence.startsWith(lastLine.trim())) {
      return linesBefore
    }

    return lines
  }

  if (isUndecided(lastLine)) {
    return dropLonelyTableHeader(linesBefore)
  }

  return dropLonelyTableHeader(lines)
}

function isUndecided(lastLine: string): boolean {
  const startsCode = readFence(lastLine) != null

  if (startsCode) {
    return true
  }

  const decidedLetters = Array.from(lastLine).filter(
    function isDecided(letter) {
      return UNDECIDED_SIGNS.includes(letter) == false
    },
  )

  const isHalfTask =
    lastLine.includes('[') && decidedLetters.join('').toLowerCase() == 'x'

  return decidedLetters.length == 0 || isHalfTask
}

// The first line of a table is only words with bars until the next line comes.
function dropLonelyTableHeader(lines: string[]): string[] {
  const lastLine = lines.at(-1) ?? ''
  const lineBefore = lines.at(-2) ?? ''

  if (isTableRow(lastLine) && isTableRow(lineBefore) == false) {
    return lines.slice(0, -1)
  }

  return lines
}

function isTableRow(text: string): boolean {
  return text.trimStart().startsWith('|')
}

function findOpenFence(lines: readonly string[]): string | null {
  let openFence: string | null = null

  for (const text of lines) {
    const fence = readFence(text)

    if (openFence == null) {
      openFence = fence
    } else if (closesFence(text, openFence)) {
      openFence = null
    }
  }

  return openFence
}

function readLines(lines: readonly SourceLine[]): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = []
  let place = 0

  while (place < lines.length) {
    const nextLines = lines.slice(place)
    const firstLine = nextLines[0]

    if (firstLine == null || isBlank(firstLine.text)) {
      place += 1
    } else {
      const { content, lineCount } = readFirstBlock(nextLines, firstLine)
      const blockLines = nextLines.slice(0, lineCount)

      blocks.push({
        ...content,
        firstLine: firstLine.line,
        source: listTexts(blockLines).join('\n'),
      })

      place += lineCount
    }
  }

  return blocks
}

const blockReaders = [
  readCode,
  readHeading,
  readRule,
  readQuote,
  readList,
  readTable,
]

function readFirstBlock(
  lines: readonly SourceLine[],
  firstLine: SourceLine,
): FoundBlock {
  for (const readBlock of blockReaders) {
    const found = readBlock(lines, firstLine)

    if (found != null) {
      return found
    }
  }

  return readParagraph(lines)
}

function readCode(
  lines: readonly SourceLine[],
  firstLine: SourceLine,
): FoundBlock | null {
  const fence = readFence(firstLine.text)

  if (fence == null) {
    return null
  }

  const linesAfter = lines.slice(1)
  const closingPlace = linesAfter.findIndex(function closes({ text }) {
    return closesFence(text, fence)
  })

  const language = firstLine.text.trim().slice(fence.length).trim()
  const indent = countIndent(firstLine.text)

  if (closingPlace == -1) {
    return {
      content: {
        kind: 'code',
        language,
        code: joinCode(linesAfter, indent),
      },
      lineCount: lines.length,
    }
  }

  return {
    content: {
      kind: 'code',
      language,
      code: joinCode(linesAfter.slice(0, closingPlace), indent),
    },
    lineCount: closingPlace + 2,
  }
}

function joinCode(lines: readonly SourceLine[], indent: number): string {
  return lines
    .map(function removeIndent({ text }) {
      return dropIndent(text, indent)
    })
    .join('\n')
}

function readFence(text: string): string | null {
  const trimmedText = text.trim()
  const fence = FENCES.find(function isHere(mark) {
    return trimmedText.startsWith(mark)
  })

  if (fence == null) {
    return null
  }

  const markCount = countSameLetters(trimmedText, 0, fence.charAt(0))
  const wordsAfter = trimmedText.slice(markCount)

  // ```code``` on one line is code inside a sentence.
  if (wordsAfter.includes('`')) {
    return null
  }

  return trimmedText.slice(0, markCount)
}

function closesFence(text: string, fence: string): boolean {
  const trimmedText = text.trim()
  const markCount = countSameLetters(trimmedText, 0, fence.charAt(0))

  return markCount == trimmedText.length && markCount >= fence.length
}

function readHeading(
  _lines: readonly SourceLine[],
  { text }: SourceLine,
): FoundBlock | null {
  const trimmedText = text.trim()
  const level = countSameLetters(trimmedText, 0, '#')
  const words = trimmedText.slice(level)

  if (level == 0 || level > DEEPEST_HEADING || words.startsWith(' ') == false) {
    return null
  }

  return {
    content: { kind: 'heading', level, words: words.trim() },
    lineCount: 1,
  }
}

function readRule(
  _lines: readonly SourceLine[],
  { text }: SourceLine,
): FoundBlock | null {
  if (isRule(text) == false) {
    return null
  }

  return { content: { kind: 'rule' }, lineCount: 1 }
}

function isRule(text: string): boolean {
  const signs = text.split(' ').join('').trim()
  const isRuleSign = ['-', '*', '_'].includes(signs.charAt(0))

  return (
    isRuleSign &&
    signs.length >= 3 &&
    countSameLetters(signs, 0, signs.charAt(0)) == signs.length
  )
}

function readQuote(
  lines: readonly SourceLine[],
  firstLine: SourceLine,
): FoundBlock | null {
  if (isQuote(firstLine) == false) {
    return null
  }

  const endPlace = lines.findIndex(function endsQuote(line) {
    return isQuote(line) == false
  })
  const quoteLines = takeLines(lines, endPlace)

  const innerLines = quoteLines.map(function dropQuoteSign({ text, line }) {
    const words = text.trimStart().slice(1)

    return { text: dropIndent(words, 1), line }
  })

  return {
    content: { kind: 'quote', blocks: readLines(innerLines) },
    lineCount: quoteLines.length,
  }
}

function isQuote({ text }: SourceLine): boolean {
  return text.trimStart().startsWith('>')
}

function readList(
  lines: readonly SourceLine[],
  firstLine: SourceLine,
): FoundBlock | null {
  const firstMarker = readListMarker(firstLine.text)

  if (firstMarker == null) {
    return null
  }

  const items: ListItem[] = []
  let place = 0

  while (startsNextItem(lines.slice(place), firstMarker)) {
    const itemLines = readItemLines(lines.slice(place))

    items.push(readItem(itemLines.lines))
    place += itemLines.lineCount
  }

  return {
    content: { kind: 'list', firstNumber: firstMarker.firstNumber, items },
    lineCount: place,
  }
}

function startsNextItem(
  lines: readonly SourceLine[],
  firstMarker: ListMarker,
): boolean {
  const [nextLine] = lines

  if (nextLine == null || isRule(nextLine.text)) {
    return false
  }

  const marker = readListMarker(nextLine.text)

  if (marker == null) {
    return false
  }

  const isNumbered = marker.firstNumber != null
  const isListNumbered = firstMarker.firstNumber != null

  return isNumbered == isListNumbered
}

// Everything up to the next sign at the same depth belongs to the item.
function readItemLines(lines: readonly SourceLine[]): FoundItem {
  const [firstLine] = lines

  if (firstLine == null) {
    return { lines: [], lineCount: 0 }
  }

  const marker = readListMarker(firstLine.text)
  const contentStart = marker?.contentStart ?? 0
  const itemIndent = marker?.indent ?? 0

  const wordsStart = contentStart - itemIndent
  const firstWords = firstLine.text.trimStart().slice(wordsStart)
  const itemLines = [{ text: firstWords, line: firstLine.line }]
  let blankCount = 0

  for (const { text, line } of lines.slice(1)) {
    const isDeeper = countIndent(text) >= itemIndent + 2
    const isNextItem = readListMarker(text) != null
    const goesOn =
      blankCount == 0 && isNextItem == false && startsBlock(text) == false

    if (isBlank(text)) {
      blankCount += 1
    } else if (isDeeper || goesOn) {
      blankCount = 0
    } else {
      break
    }

    itemLines.push({ text: dropIndent(text, contentStart), line })
  }

  // The blank lines after the last item end the list.
  const isListOver = isListOverAfter(lines.slice(itemLines.length))

  if (isListOver) {
    return {
      lines: itemLines,
      lineCount: itemLines.length - blankCount,
    }
  }

  return { lines: itemLines, lineCount: itemLines.length }
}

function isListOverAfter(linesAfter: readonly SourceLine[]): boolean {
  const [nextLine] = linesAfter

  return nextLine == null || readListMarker(nextLine.text) == null
}

function readItem(lines: SourceLine[]): ListItem {
  const [firstLine, ...otherLines] = lines

  if (firstLine == null) {
    return { line: 0, task: null, blocks: [] }
  }

  const task = readTaskState(firstLine.text)

  if (task == null) {
    return { line: firstLine.line, task, blocks: readLines(lines) }
  }

  const taskWords = { ...firstLine, text: firstLine.text.slice(3).trim() }

  return {
    line: firstLine.line,
    task,
    blocks: readLines([taskWords, ...otherLines]),
  }
}

function readTaskState(words: string): TaskState | null {
  const sign = words.slice(0, 3).toLowerCase()
  const letterAfter = words.charAt(3)

  if (letterAfter != ' ' && letterAfter != '') {
    return null
  }

  if (sign == '[ ]') {
    return 'open'
  }

  if (sign == '[x]') {
    return 'done'
  }

  return null
}

function readListMarker(text: string): ListMarker | null {
  const indent = countIndent(text)
  const words = text.trim()

  if (BULLETS.includes(words.charAt(0)) && hasSpaceAt(words, 1)) {
    return { indent, contentStart: indent + 2, firstNumber: null }
  }

  const digitCount = countDigits(words)
  const signAfterNumber = words.charAt(digitCount)
  const isNumbered = signAfterNumber == '.' || signAfterNumber == ')'

  if (digitCount == 0 || !isNumbered || !hasSpaceAt(words, digitCount + 1)) {
    return null
  }

  return {
    indent,
    contentStart: indent + digitCount + 2,
    firstNumber: Number(words.slice(0, digitCount)),
  }
}

function hasSpaceAt(words: string, place: number): boolean {
  return words.charAt(place) == ' ' || words.length == place
}

function countDigits(words: string): number {
  let digitCount = 0

  while (
    digitCount < words.length &&
    DIGITS.includes(words.charAt(digitCount))
  ) {
    digitCount += 1
  }

  return digitCount
}

function readTable(lines: readonly SourceLine[]): FoundBlock | null {
  const [headerLine, dividerLine] = lines

  if (headerLine == null || dividerLine == null) {
    return null
  }

  const header = splitCells(headerLine.text)
  const dividers = splitCells(dividerLine.text)

  if (
    headerLine.text.includes('|') == false ||
    header.length != dividers.length ||
    dividers.every(isDivider) == false
  ) {
    return null
  }

  const endPlace = lines.findIndex(function endsTable({ text }) {
    return text.includes('|') == false
  })
  const tableLines = takeLines(lines, endPlace)

  const rows = tableLines.slice(2).map(function toRow({ text }) {
    const cells = splitCells(text)

    return header.map(function readCell(_, column) {
      return cells[column] ?? ''
    })
  })

  return {
    content: { kind: 'table', sides: dividers.map(readSide), header, rows },
    lineCount: tableLines.length,
  }
}

function isDivider(cell: string): boolean {
  const dashes = cell.split(':').join('')

  return dashes != '' && countSameLetters(dashes, 0, '-') == dashes.length
}

function readSide(divider: string): ColumnSide {
  if (divider.endsWith(':') == false) {
    return 'start'
  }

  if (divider.startsWith(':')) {
    return 'center'
  }

  return 'end'
}

function splitCells(text: string): string[] {
  const cells: string[] = []
  let cell = ''
  let isInCode = false
  let isEscaped = false

  for (const letter of dropOuterBars(text.trim())) {
    if (letter == '`') {
      isInCode = isInCode == false
    }

    if (letter == '|' && isEscaped) {
      cell = `${cell.slice(0, -1)}|`
    } else if (letter == '|' && isInCode == false) {
      cells.push(cell.trim())
      cell = ''
    } else {
      cell += letter
    }

    isEscaped = letter == '\\'
  }

  return [...cells, cell.trim()]
}

function dropOuterBars(row: string): string {
  let innerRow = row

  if (innerRow.startsWith('|')) {
    innerRow = innerRow.slice(1)
  }

  if (innerRow.endsWith('|') && innerRow.endsWith('\\|') == false) {
    innerRow = innerRow.slice(0, -1)
  }

  return innerRow
}

function readParagraph(lines: readonly SourceLine[]): FoundBlock {
  const endPlace = lines.findIndex(function endsParagraph({ text }, place) {
    if (place == 0) {
      return false
    }

    return (
      isBlank(text) ||
      startsBlock(text) ||
      readTable(lines.slice(place)) != null
    )
  })
  const paragraphLines = takeLines(lines, endPlace)

  return {
    content: { kind: 'paragraph', words: joinWords(listTexts(paragraphLines)) },
    lineCount: paragraphLines.length,
  }
}

// Only 1. starts a list inside a paragraph. 2027. is the end of a sentence.
function startsBlock(text: string): boolean {
  const marker = readListMarker(text)
  const startsList = marker != null && (marker.firstNumber ?? 1) == 1
  const line = { text, line: 0 }

  return (
    startsList ||
    readHeading([line], line) != null ||
    readFence(text) != null ||
    isRule(text) ||
    isQuote(line)
  )
}

// Two spaces or a backslash at the end of a line keep the line break.
function joinWords(texts: readonly string[]): string {
  let words = ''

  for (const text of texts) {
    const lineWords = text.trim()

    if (text.endsWith('  ')) {
      words += `${lineWords}\n`
    } else if (lineWords.endsWith('\\')) {
      words += `${lineWords.slice(0, -1)}\n`
    } else {
      words += `${lineWords} `
    }
  }

  return words.trim()
}

function listTexts(lines: readonly SourceLine[]): string[] {
  return lines.map(function readText({ text }) {
    return text
  })
}

function takeLines(
  lines: readonly SourceLine[],
  endPlace: number,
): readonly SourceLine[] {
  if (endPlace == -1) {
    return lines
  }

  return lines.slice(0, endPlace)
}

function isBlank(text: string): boolean {
  return text.trim() == ''
}

function countIndent(text: string): number {
  let indent = 0

  for (const letter of text) {
    if (letter == ' ') {
      indent += 1
    } else if (letter == '\t') {
      indent += TAB_WIDTH
    } else {
      return indent
    }
  }

  return indent
}

function dropIndent(text: string, width: number): string {
  let place = 0
  let droppedWidth = 0

  while (droppedWidth < width) {
    const letter = text.charAt(place)

    if (letter != ' ' && letter != '\t') {
      return text.slice(place)
    }

    droppedWidth += countIndent(letter)
    place += 1
  }

  return text.slice(place)
}
