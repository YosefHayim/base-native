import { describe, expect, test } from 'vitest'

import {
  findNeighborLetter,
  findUsedLetter,
  readLetterPlace,
  readLetterStep,
} from './index-bar-letters'

const letters = ['A', 'B', 'C', 'D']
const usedLetters = ['A', 'C']

describe('letters at the side of a list', function describeLetters() {
  test('the finger is on the letter it covers', function readsPlace() {
    expect(readLetterPlace({ down: 45, height: 80, letterCount: 4 })).toBe(2)
  })

  test('a finger past the ends stays on the first and the last letter', function staysInside() {
    expect(readLetterPlace({ down: -30, height: 80, letterCount: 4 })).toBe(0)
    expect(readLetterPlace({ down: 200, height: 80, letterCount: 4 })).toBe(3)
  })

  test('a pale letter leads to the next one that has something', function findsNext() {
    expect(findUsedLetter(letters, usedLetters, 1)).toBe('C')
  })

  test('a letter that has something leads to itself', function findsItself() {
    expect(findUsedLetter(letters, usedLetters, 0)).toBe('A')
  })

  test('after the last used letter it stays on the last one', function findsLast() {
    expect(findUsedLetter(letters, usedLetters, 3)).toBe('C')
    expect(findUsedLetter(letters, [], 3)).toBeNull()
  })

  test('the arrow keys pass over pale letters', function walks() {
    const walk = { letters, usedLetters }

    expect(findNeighborLetter({ ...walk, letter: 'A', step: 1 })).toBe('C')
    expect(findNeighborLetter({ ...walk, letter: 'A', step: -1 })).toBeNull()
  })

  test('a short list shows only as many letters as fit', function thinsOut() {
    expect(readLetterStep(400, 26)).toBe(1)
    expect(readLetterStep(200, 26)).toBe(2)
  })
})
