import { expect, test } from 'vitest'

import { readWrittenPieces } from './written-words'

test('words between two backticks are shown as code, without the backticks', () => {
  const pieces = readWrittenPieces('Open `button.tsx` and save')

  expect(pieces).toEqual([
    { start: 0, letters: 'Open ', isCode: false },
    { start: 6, letters: 'button.tsx', isCode: true },
    { start: 17, letters: ' and save', isCode: false },
  ])
})

test('a sentence can start with code', () => {
  const [firstPiece] = readWrittenPieces('`npx touchmade` copies files')

  expect(firstPiece).toEqual({
    start: 1,
    letters: 'npx touchmade',
    isCode: true,
  })
})
