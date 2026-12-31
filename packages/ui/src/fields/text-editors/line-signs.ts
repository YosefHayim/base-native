import { DIGITS } from '../../words-and-labels/characters'

export type EditorLineFormat =
  'heading' | 'bulletList' | 'orderedList' | 'quote'

export interface EditorLine {
  format: EditorLineFormat | null
  // The spaces in front, which make a list inside a list.
  indent: string
  // Everything before the words, such as "  - " or "12. ".
  sign: string
  words: string
  // The number of a numbered line, the size of a heading, otherwise 0.
  count: number
  isTask: boolean
  isTaskDone: boolean
}

interface FoundSign {
  format: EditorLineFormat
  sign: string
  count: number
}

const BULLETS = ['- ', '* ', '+ ']
const OPEN_TASK = '[ ] '
const DONE_TASKS = ['[x] ', '[X] ']
const MOST_HEADING_SIGNS = 6

export function readLine(line: string): EditorLine {
  const indent = readIndent(line)
  const rest = line.slice(indent.length)
  const found = findSign(rest)

  if (found == null) {
    return {
      format: null,
      indent,
      sign: '',
      words: line,
      count: 0,
      isTask: false,
      isTaskDone: false,
    }
  }

  const words = rest.slice(found.sign.length)
  const taskSign = words.slice(0, OPEN_TASK.length)
  const isTaskDone = DONE_TASKS.includes(taskSign)
  const isTask =
    found.format == 'bulletList' && (isTaskDone || taskSign == OPEN_TASK)

  if (isTask) {
    return {
      ...found,
      indent,
      sign: indent + found.sign + taskSign,
      words: words.slice(taskSign.length),
      isTask,
      isTaskDone,
    }
  }

  return {
    ...found,
    indent,
    sign: indent + found.sign,
    words,
    isTask: false,
    isTaskDone: false,
  }
}

// The sign a line needs to become this kind of line.
export function writeLineSign(
  format: EditorLineFormat,
  indent: string,
  count: number,
): string {
  switch (format) {
    case 'heading':
      return '## '
    case 'bulletList':
      return `${indent}- `
    case 'orderedList':
      return `${indent}${count}. `
    case 'quote':
      return '> '
  }
}

// What the next line starts with after return, or null when nothing goes on.
export function writeNextLineSign(line: EditorLine): string | null {
  switch (line.format) {
    case 'bulletList': {
      const bullet = line.sign.trimStart().charAt(0)

      if (line.isTask) {
        return `${line.indent}${bullet} ${OPEN_TASK}`
      }

      return line.sign
    }

    case 'orderedList': {
      const separator = line.sign.trimEnd().slice(-1)

      return `${line.indent}${line.count + 1}${separator} `
    }

    case 'quote':
      return line.sign
    default:
      return null
  }
}

function readIndent(line: string): string {
  const wordsLength = line.trimStart().length

  return line.slice(0, line.length - wordsLength)
}

function findSign(rest: string): FoundSign | null {
  for (const bullet of BULLETS) {
    if (rest.startsWith(bullet)) {
      return { format: 'bulletList', sign: bullet, count: 0 }
    }
  }

  if (rest.startsWith('> ')) {
    return { format: 'quote', sign: '> ', count: 0 }
  }

  if (rest.includes(' ') == false) {
    return null
  }

  const firstWord = rest.slice(0, rest.indexOf(' '))

  return findHeadingSign(firstWord) ?? findNumberSign(firstWord)
}

function findHeadingSign(signs: string): FoundSign | null {
  const isHeading =
    signs != '' &&
    signs.length <= MOST_HEADING_SIGNS &&
    signs == '#'.repeat(signs.length)

  if (isHeading == false) {
    return null
  }

  return { format: 'heading', sign: `${signs} `, count: signs.length }
}

function findNumberSign(numberSign: string): FoundSign | null {
  const digits = numberSign.slice(0, -1)
  const isNumber = digits != '' && digits.length < 10 && areDigits(digits)
  const hasSeparator = numberSign.endsWith('.') || numberSign.endsWith(')')

  if (isNumber == false || hasSeparator == false) {
    return null
  }

  return {
    format: 'orderedList',
    sign: `${numberSign} `,
    count: Number(digits),
  }
}

function areDigits(letters: string): boolean {
  for (const letter of letters) {
    if (DIGITS.includes(letter) == false) {
      return false
    }
  }

  return true
}
