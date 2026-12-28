import { describe, expect, test } from 'vitest'

import {
  pickNextWord,
  planEndingShift,
  planPieceMove,
  readPiecePlace,
  splitSentence,
  writeSpokenSentence,
} from './rotating-words-sentence'

describe('the sentence', function describeSentence() {
  test('it can break between any two words', function splitsWords() {
    const pieces = splitSentence('A table for {word} tonight')

    expect(
      pieces.map(function readText({ before }) {
        return before
      }),
    ).toEqual(['A', 'table', 'for', '', 'tonight'])
    expect(pieces[3]?.changes).toBe(true)
    expect(pieces[4]?.changes).toBe(false)
  })

  test('a comma stays with the changing word', function keepsComma() {
    const [piece] = splitSentence('({word}), please')

    expect(piece).toMatchObject({ changes: true, before: '(', after: '),' })
  })

  test('a screen reader hears one sentence with every word', function speaksOnce() {
    expect(
      writeSpokenSentence('A table for {word} tonight', ['two', 'four']),
    ).toBe('A table for two, four tonight')
  })
})

describe('making room', function describeRoom() {
  test('words on the same line slide to their new place', function slides() {
    const move = planPieceMove({
      from: { start: 140, top: 0 },
      to: { start: 180, top: 0 },
    })

    expect(move).toEqual({ shift: -40, opacity: 1 })
  })

  test('a word that goes to another line appears there', function appears() {
    const move = planPieceMove({
      from: { start: 260, top: 0 },
      to: { start: 0, top: 38 },
    })

    expect(move).toEqual({ shift: 0, opacity: 0 })
  })

  test('before anything is measured nothing moves', function waits() {
    const move = planPieceMove({ from: undefined, to: { start: 10, top: 0 } })

    expect(move).toEqual({ shift: 0, opacity: 1 })
  })

  test('from right to left a longer word keeps its right edge', function mirrors() {
    const shortWord = { x: 100, y: 0, width: 60 }
    const longWord = { x: 40, y: 0, width: 120 }

    expect(readPiecePlace(shortWord, true)).toEqual(
      readPiecePlace(longWord, true),
    )
    expect(readPiecePlace(shortWord, false).start).toBe(100)
  })

  test('a comma starts where the last word ended', function movesComma() {
    const change = { fromWidth: 60, toWidth: 100 }

    expect(planEndingShift({ ...change, isRightToLeft: false })).toBe(-40)
    expect(planEndingShift({ ...change, isRightToLeft: true })).toBe(40)
  })
})

describe('whose turn it is', function describeTurn() {
  test('after the last word the first one comes back', function startsOver() {
    expect(pickNextWord({ wordIndex: 2, wordCount: 3, isLooping: true })).toBe(
      0,
    )
  })

  test('without a loop it stays at the last word', function staysAtEnd() {
    expect(pickNextWord({ wordIndex: 1, wordCount: 3, isLooping: false })).toBe(
      2,
    )
    expect(
      pickNextWord({ wordIndex: 2, wordCount: 3, isLooping: false }),
    ).toBeNull()
  })

  test('one word alone never changes', function staysAlone() {
    expect(
      pickNextWord({ wordIndex: 0, wordCount: 1, isLooping: true }),
    ).toBeNull()
  })
})
