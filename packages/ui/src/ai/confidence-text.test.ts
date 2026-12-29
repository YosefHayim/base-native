import { describe, expect, test } from 'vitest'

import {
  placeStrands,
  readConfidence,
  readTextDirection,
  splitLinesIntoPieces,
} from './confidence-text-threads'

const ferryParts = [
  { text: 'The ferry leaves ' },
  { text: 'at 21:40 or later', confidence: 'unsure' },
  { text: '.' },
] as const

describe('the words over a thread', function describeWords() {
  test('a phrase that goes on in the next line has a piece in both lines', function splitsOverLines() {
    const pieces = splitLinesIntoPieces(
      ['The ferry leaves at ', '21:40 or later.'],
      ferryParts,
    )

    expect(pieces).toEqual([
      [
        { partIndex: 0, text: 'The ferry leaves ' },
        { partIndex: 1, text: 'at' },
      ],
      [
        { partIndex: 1, text: '21:40 or later' },
        { partIndex: 2, text: '.' },
      ],
    ])
  })

  test('a line without unsure words holds only sure words', function keepsLinesApart() {
    const pieces = splitLinesIntoPieces(
      ['The ferry ', 'leaves ', 'at 21:40 or later.'],
      ferryParts,
    )

    expect(pieces[0]).toEqual([{ partIndex: 0, text: 'The ferry' }])
    expect(pieces[1]).toEqual([{ partIndex: 0, text: 'leaves' }])
  })

  test('words without a confidence are sure', function defaultsToSure() {
    expect(readConfidence({ text: 'The ferry leaves' })).toBe('sure')
  })
})

describe('the strands of a thread', function describeStrands() {
  const dashes = { strand: 6, gap: 4, thickness: 2 }

  test('a thread begins and ends with a whole strand', function endsExactly() {
    const strands = placeStrands(99, dashes)
    const lastStrand = strands.at(-1)

    expect(strands).toHaveLength(10)
    expect(strands[0]).toEqual({ start: 0, length: 6 })
    expect(lastStrand?.start).toBeCloseTo(93)
    expect(lastStrand?.length).toBe(6)
  })

  test('a word too short for two strands gets one along its width', function fillsShortWord() {
    expect(placeStrands(8, dashes)).toEqual([{ start: 0, length: 8 }])
  })

  test('nothing is drawn before the width is known', function waitsForWidth() {
    expect(placeStrands(0, dashes)).toEqual([])
  })
})

describe('the reading direction', function describeDirection() {
  test('the first letter decides, not a number before it', function skipsNumbers() {
    expect(readTextDirection('21:40 המעבורת')).toBe('rtl')
    expect(readTextDirection('21:40 the ferry')).toBe('ltr')
  })

  test('a foreign name later in the text changes nothing', function keepsFirst() {
    expect(readTextDirection('המעבורת Aurora')).toBe('rtl')
    expect(readTextDirection('The street הרצל')).toBe('ltr')
  })
})
