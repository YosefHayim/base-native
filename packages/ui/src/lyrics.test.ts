import { expect, test } from 'vitest'

import {
  findRowMiddle,
  findRowNumber,
  type LyricsLine,
  listRows,
  pickRowLight,
  readLetterLight,
  readSungShare,
} from './lyrics-lines'

const lines: LyricsLine[] = [
  { id: 'one', text: 'Rain on the tram', start: 2, end: 4 },
  { id: 'two', text: 'we ride', start: 12, wordStarts: [12, 14] },
  { id: 'three', text: 'home', start: 16 },
]

test('a long part without singing gets its own row', () => {
  const rows = listRows(lines)
  const kinds = rows.map(function readKind(row) {
    return row.kind
  })

  expect(kinds).toEqual(['line', 'break', 'line', 'line'])
  expect(rows[1]).toMatchObject({ start: 4, end: 12 })
})

test('a long wait before the first line is a break too', () => {
  const rows = listRows([{ id: 'late', text: 'Late', start: 9 }])

  expect(rows[0]).toMatchObject({ kind: 'break', start: 0, end: 9 })
})

test('a line without an end lasts until the next one', () => {
  expect(listRows(lines)[2]).toMatchObject({ start: 12, end: 16 })
})

test('words follow their own times when the song has them', () => {
  const row = listRows(lines)[2]

  expect(row).toMatchObject({
    words: [
      { text: 'we', start: 12, end: 14 },
      { text: 'ride', start: 14, end: 16 },
    ],
  })
})

test('without word times a longer word takes longer', () => {
  const line = { id: 'one', text: 'an old lantern', start: 0, end: 12 }
  const row = listRows([line])[0]

  expect(row).toMatchObject({
    words: [
      { start: 0, end: 2 },
      { start: 2, end: 5 },
      { start: 5, end: 12 },
    ],
  })
})

test('the middle holds the last line that has begun', () => {
  const rows = listRows(lines)

  expect(findRowNumber(rows, 0)).toBe(0)
  expect(findRowNumber(rows, 3)).toBe(0)
  expect(findRowNumber(rows, 8)).toBe(1)
  expect(findRowNumber(rows, 16)).toBe(3)
  expect(findRowNumber(rows, 90)).toBe(3)
})

test('the middle of a row counts everything above it', () => {
  const rows = listRows(lines)
  const heights = new Map([
    ['one', 50],
    ['break before two', 40],
    ['two', 90],
  ])

  expect(findRowMiddle({ rows, rowId: 'two', heights })).toBe(135)
  expect(findRowMiddle({ rows, rowId: 'three', heights })).toBeNull()
})

test('a word fills as it is sung', () => {
  const word = { start: 10, end: 12 }

  expect(readSungShare(word, 9)).toBe(0)
  expect(readSungShare(word, 11)).toBe(0.5)
  expect(readSungShare(word, 13)).toBe(1)
})

test('the light reaches the first letter first and the last one at the end', () => {
  const first = { letterNumber: 0, letterCount: 6 }
  const last = { letterNumber: 5, letterCount: 6 }

  expect(readLetterLight({ ...first, share: 0.5 })).toBe(1)
  expect(readLetterLight({ ...last, share: 0.5 })).toBe(0)
  expect(readLetterLight({ ...last, share: 1 })).toBe(1)
  expect(readLetterLight({ ...first, share: 0 })).toBe(0)
})

test('every line is clear for somebody who scrolls to read', () => {
  const far = { rowNumber: 9, activeNumber: 1 }

  expect(pickRowLight({ ...far, isFollowing: false })).toBeGreaterThan(
    pickRowLight({ ...far, isFollowing: true }),
  )
})
