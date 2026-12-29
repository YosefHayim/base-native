import { expect, test } from 'vitest'

import { countMinutesLeft, countWords } from './reading-time'

test('counts the words of all paragraphs, and no empty places', function countAll() {
  const wordCount = countWords(['We keep  your name', ' and your email '])

  expect(wordCount).toBe(7)
})

test('a short text still takes one minute', function readShortText() {
  expect(countMinutesLeft({ wordCount: 40, readShare: 0 })).toBe(1)
})

test('the minutes go down while someone reads', function readHalf() {
  expect(countMinutesLeft({ wordCount: 920, readShare: 0 })).toBe(4)
  expect(countMinutesLeft({ wordCount: 920, readShare: 0.5 })).toBe(2)
})

test('nothing is left only at the last word', function finishReading() {
  expect(countMinutesLeft({ wordCount: 920, readShare: 0.99 })).toBe(1)
  expect(countMinutesLeft({ wordCount: 920, readShare: 1 })).toBe(0)
})
