export type SentFileKind =
  'photo' | 'video' | 'voice' | 'text' | 'pdf' | 'other'
export type DrawingName = 'bowl' | 'cup' | 'vase' | 'apron'

// A file in a conversation. Its address only works in this browser.
export interface SentFile {
  id: string
  kind: SentFileKind
  name: string
  // The letters after the last dot, such as PDF.
  ending: string
  byteCount: number
  address: string
  // A photo of the example, which this app draws itself.
  drawing?: DrawingName | undefined
  // A still picture of a photo or a video, and its shape.
  picture?: string | undefined
  width?: number | undefined
  height?: number | undefined
  // The pages of a text file, and whether they are only its first part.
  pages?: readonly string[] | undefined
  isFirstPart?: boolean | undefined
  // The sound of a voice note, from 0 to 1.
  levels?: number[] | undefined
  seconds?: number | undefined
  // Where the kept part starts, after somebody cut the note.
  startsAt?: number | undefined
}

// What the browser says about a file before anybody has opened it.
export interface FileFacts {
  name: string
  type: string
  size: number
}

export type FileChoice = 'photo' | 'file'

export type FileProblem = 'empty' | 'too-large' | 'not-a-photo' | 'program'

const MEGABYTE = 1024 * 1024

export const MOST_BYTES = 100 * MEGABYTE
export const MOST_FILES = 10

// More of a text would keep a phone busy for seconds. The rest is in the file.
export const MOST_TEXT_BYTES = 200 * 1024
const MOST_PAGES = 100
const MOST_FOUND = 500

// A chat that passes programs on also passes viruses on.
const PROGRAM_ENDINGS = [
  'app',
  'apk',
  'bat',
  'cmd',
  'com',
  'dmg',
  'exe',
  'jar',
  'msi',
  'pkg',
  'ps1',
  'scr',
  'sh',
  'vbs',
]

const TEXT_ENDINGS = ['csv', 'json', 'log', 'md', 'txt', 'yaml', 'yml']

export function readEnding(name: string) {
  const parts = name.split('.')

  if (parts.length < 2) {
    return ''
  }

  return parts.at(-1) ?? ''
}

export function readFileKind({ name, type }: FileFacts): SentFileKind {
  if (type.startsWith('image/')) {
    return 'photo'
  }

  if (type.startsWith('video/')) {
    return 'video'
  }

  if (type.startsWith('audio/')) {
    return 'voice'
  }

  if (type == 'application/pdf') {
    return 'pdf'
  }

  const ending = readEnding(name).toLowerCase()

  // Some computers don't know the type of a simple text file.
  if (type == 'text/plain' || TEXT_ENDINGS.includes(ending)) {
    return 'text'
  }

  return 'other'
}

export function findFileProblem(
  file: FileFacts,
  choice: FileChoice,
): FileProblem | null {
  const ending = readEnding(file.name).toLowerCase()
  const kind = readFileKind(file)

  if (PROGRAM_ENDINGS.includes(ending)) {
    return 'program'
  }

  if (choice == 'photo' && kind != 'photo' && kind != 'video') {
    return 'not-a-photo'
  }

  if (file.size == 0) {
    return 'empty'
  }

  if (file.size > MOST_BYTES) {
    return 'too-large'
  }

  return null
}

export function readFileSize(byteCount: number) {
  if (byteCount < 1024) {
    return `${byteCount} B`
  }

  if (byteCount < MEGABYTE) {
    return `${Math.round(byteCount / 1024)} KB`
  }

  const megabytes = byteCount / MEGABYTE

  return `${megabytes.toFixed(1)} MB`
}

export const LETTERS_IN_A_LINE = 74
export const LINES_ON_A_PAGE = 46

export interface FoundWords {
  pageNumber: number
  lineNumber: number
  // How many letters stand before it in its line.
  start: number
}

export function findInPages(pages: readonly string[], search: string) {
  const found: FoundWords[] = []
  const wanted = search.toLowerCase()

  if (wanted == '') {
    return found
  }

  for (const [pageIndex, page] of pages.entries()) {
    for (const [lineNumber, line] of page.toLowerCase().split('\n').entries()) {
      let start = line.indexOf(wanted)

      while (start != -1) {
        found.push({ pageNumber: pageIndex + 1, lineNumber, start })

        if (found.length == MOST_FOUND) {
          return found
        }

        start = line.indexOf(wanted, start + wanted.length)
      }
    }
  }

  return found
}

// Cuts a text into lines and pages, as a printer would, and stops when there are
// more than anybody reads here.
export function splitIntoPages(text: string) {
  const pages: string[] = []
  let pageLines: string[] = []

  for (const line of text.split('\n')) {
    for (const shortLine of splitLongLine(line)) {
      if (pageLines.length == LINES_ON_A_PAGE) {
        pages.push(pageLines.join('\n'))
        pageLines = []
      }

      if (pages.length == MOST_PAGES) {
        return { pages, isFirstPart: true }
      }

      pageLines.push(shortLine)
    }
  }

  pages.push(pageLines.join('\n'))

  return { pages, isFirstPart: false }
}

function splitLongLine(line: string) {
  const shortLines: string[] = []
  let rest = line

  while (rest.length > LETTERS_IN_A_LINE) {
    const lastSpace = rest.lastIndexOf(' ', LETTERS_IN_A_LINE)
    let end = LETTERS_IN_A_LINE

    // An address without a space can be longer than the page is wide.
    if (lastSpace > 0) {
      end = lastSpace
    }

    shortLines.push(rest.slice(0, end))
    rest = rest.slice(end).trimStart()
  }

  shortLines.push(rest)

  return shortLines
}
