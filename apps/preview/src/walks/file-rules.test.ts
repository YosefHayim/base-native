import { describe, expect, test } from 'vitest'

import {
  findFileProblem,
  findInPages,
  LETTERS_IN_A_LINE,
  MOST_BYTES,
  readFileKind,
  readFileSize,
  splitIntoPages,
} from './file-rules'

const bowlPhoto = { name: 'Bowl.JPG', type: 'image/jpeg', size: 1_300_000 }
const priceList = { name: 'prices.pdf', type: 'application/pdf', size: 9000 }

describe('what somebody may send', () => {
  test('photos, videos and files of a normal size go through', () => {
    expect(findFileProblem(bowlPhoto, 'photo')).toBe(null)
    expect(findFileProblem(priceList, 'file')).toBe(null)
  })

  test('a file over the limit is refused, and one right at it is not', () => {
    const largest = { ...priceList, size: MOST_BYTES }
    const tooLarge = { ...priceList, size: MOST_BYTES + 1 }

    expect(findFileProblem(largest, 'file')).toBe(null)
    expect(findFileProblem(tooLarge, 'file')).toBe('too-large')
  })

  test('a document is refused where only photos were asked for', () => {
    expect(findFileProblem(priceList, 'photo')).toBe('not-a-photo')
  })

  test('a program is refused, also with capital letters', () => {
    const program = { name: 'Setup.EXE', type: '', size: 5000 }

    expect(findFileProblem(program, 'file')).toBe('program')
  })

  test('an empty file is refused', () => {
    const emptyFile = { ...priceList, size: 0 }

    expect(findFileProblem(emptyFile, 'file')).toBe('empty')
  })
})

test('a text file is known by its name when the browser has no type', () => {
  const notes = { name: 'glaze.md', type: '', size: 40 }

  expect(readFileKind(notes)).toBe('text')
  expect(readFileKind(bowlPhoto)).toBe('photo')
  expect(readFileKind(priceList)).toBe('pdf')
  expect(readFileKind({ name: 'kiln.zip', type: '', size: 4 })).toBe('other')
})

test('a size reads as people say it', () => {
  expect(readFileSize(900)).toBe('900 B')
  expect(readFileSize(20_480)).toBe('20 KB')
  expect(readFileSize(1_300_000)).toBe('1.2 MB')
})

describe('a text on pages', () => {
  test('nothing of it is lost and no line is too long', () => {
    const words = Array.from({ length: 900 }, function writeWord(_word, place) {
      return `cup${place}`
    })
    const { pages, isFirstPart } = splitIntoPages(
      `${words.join(' ')}\n${'x'.repeat(200)}`,
    )
    const lines = pages.join('\n').split('\n')
    const longestLine = Math.max(...lines.map((line) => line.length))

    expect(isFirstPart).toBe(false)
    expect(pages.length).toBeGreaterThan(1)
    expect(longestLine).toBeLessThanOrEqual(LETTERS_IN_A_LINE)

    for (const word of words) {
      expect(lines.join(' ')).toContain(word)
    }
  })

  test('every place of a word is found, whatever its capitals', () => {
    const pages = ['Blue bowl\nblue cup, blue vase', 'one more Blue']

    expect(findInPages(pages, 'blue')).toEqual([
      { pageNumber: 1, lineNumber: 0, start: 0 },
      { pageNumber: 1, lineNumber: 1, start: 0 },
      { pageNumber: 1, lineNumber: 1, start: 10 },
      { pageNumber: 2, lineNumber: 0, start: 9 },
    ])
    expect(findInPages(pages, '')).toEqual([])
  })

  test('empty lines and the space before a line stay', () => {
    expect(splitIntoPages('one\n\n  two').pages).toEqual(['one\n\n  two'])
  })

  test('a text without an end becomes 100 pages, and says there is more', () => {
    const { pages, isFirstPart } = splitIntoPages('hot\n'.repeat(2_000_000))

    expect(pages).toHaveLength(100)
    expect(isFirstPart).toBe(true)
  })

  test('a word that stands everywhere is marked 500 times and not forever', () => {
    expect(findInPages(['a'.repeat(9000)], 'a')).toHaveLength(500)
  })
})
