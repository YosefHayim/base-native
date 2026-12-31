import { describe, expect, test } from 'vitest'

import { hasEverySearchedWord, splitSearchedText } from './highlight-text-rules'

// Shows the marks as brackets, so a test reads like the text on the screen.
function showMarks(text: string, search: string | readonly string[]) {
  const parts = splitSearchedText(text, search)

  const shownParts = parts.map(function showPart(part) {
    if (part.isMarked) {
      return `[${part.words}]`
    }

    return part.words
  })

  return shownParts.join('')
}

describe('the searched words in a text', function describeMarks() {
  test('are marked in capitals and small letters', function markCapitals() {
    expect(showMarks('Oat milk, OATS', 'oat')).toBe('[Oat] milk, [OAT]S')
  })

  test('are marked with and without accents', function markAccents() {
    expect(showMarks('Crème brûlée', 'creme')).toBe('[Crème] brûlée')
    expect(showMarks('Creme', 'crème')).toBe('[Creme]')
    expect(showMarks('Straße 4', 'strasse')).toBe('[Straße] 4')
    expect(showMarks('שָׁלוֹם רב', 'שלום')).toBe('[שָׁלוֹם] רב')
  })

  test('take an accent along that is written after its letter', function markLoose() {
    expect(showMarks('cafe\u0301s', 'cafe')).toBe('[cafe\u0301]s')
  })

  test('stay in place after emoji', function markAfterEmoji() {
    expect(showMarks('🥐 Croissant', 'cro')).toBe('🥐 [Cro]issant')
  })

  test('are marked one by one, and together when they are neighbors', function markSeveral() {
    expect(showMarks('New York, York', 'york new')).toBe('[New York], [York]')
    expect(showMarks('bananas', 'ban anas')).toBe('[bananas]')
  })

  test('in a list stay whole phrases', function markPhrases() {
    expect(showMarks('New shoes in New York', ['new york'])).toBe(
      'New shoes in [New York]',
    )
  })

  test('mark nothing when the search is empty', function markNothing() {
    expect(showMarks('Oat milk', '  ')).toBe('Oat milk')
    expect(showMarks('', 'oat')).toBe('')
  })

  test('are read as they are, also signs that mean something in code', function markSigns() {
    expect(showMarks('C++ (basics)', 'c++ (')).toBe('[C++ (]basics)')
  })
})

describe('a text that is searched', function describeFinding() {
  test('needs every word, in any order', function needEveryWord() {
    expect(hasEverySearchedWord('São Paulo, Brazil', 'brazil sao')).toBe(true)
    expect(hasEverySearchedWord('São Paulo, Brazil', 'sao rio')).toBe(false)
    expect(hasEverySearchedWord('São Paulo, Brazil', '')).toBe(true)
  })
})
