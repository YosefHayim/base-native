import { describe, expect, test, vi } from 'vitest'

import {
  countAllWords,
  countSecondsLeft,
  findPlaceInNewText,
  keepInPace,
  readOffset,
  readOn,
  readPlaceAfterKey,
  readPlaceAtOffset,
  splitParagraphs,
  stopAtLine,
} from './teleprompter-pace'

const speech = splitParagraphs(
  'One two three four\n\nfive six\n   \nseven eight',
)
const heights = new Map([
  ['paragraph-0', 80],
  ['paragraph-2', 40],
  ['paragraph-4', 40],
])
const screen = { paragraphs: speech, heights, lineHeight: 40 }

function readForSeconds(seconds: number, wordsPerMinute: number): number {
  const framesPerSecond = 60
  let framesLeft = seconds * framesPerSecond
  let place = 0

  while (framesLeft > 0) {
    framesLeft -= 1
    place = readOn({
      place,
      seconds: 1 / framesPerSecond,
      wordsPerMinute,
      wordCount: 10_000,
    })
  }

  return place
}

describe('the pace', function describePace() {
  test.each([60, 130, 240])(
    'at %i words per minute exactly so many words pass in a minute',
    function keepsPace(wordsPerMinute) {
      expect(readForSeconds(60, wordsPerMinute)).toBeCloseTo(wordsPerMinute, 6)
    },
  )

  test('keeps the pace of the app, also between two steps of the wheel', function keepsOwnPace() {
    const limits = { min: 60, max: 240 }

    expect(keepInPace(132, limits)).toBe(132)
    expect(keepInPace(20, limits)).toBe(60)
    expect(keepInPace(900, limits)).toBe(240)
  })

  test('stops at the last word, also after a long pause', function stopsAtEnd() {
    const place = readOn({
      place: 7,
      seconds: 3600,
      wordsPerMinute: 130,
      wordCount: 8,
    })

    expect(place).toBe(8)
  })

  test('the time that is left follows the pace', function countsTime() {
    const reading = { place: 60, wordCount: 260 }

    expect(countSecondsLeft({ ...reading, wordsPerMinute: 100 })).toBe(120)
    expect(countSecondsLeft({ ...reading, wordsPerMinute: 200 })).toBe(60)
    expect(
      countSecondsLeft({ place: 260, wordCount: 260, wordsPerMinute: 100 }),
    ).toBe(0)
  })
})

describe('the text', function describeText() {
  test('counts words, and no empty lines', function countsWords() {
    expect(speech).toHaveLength(3)
    expect(countAllWords(speech)).toBe(8)
    expect(splitParagraphs('  \n \n')).toEqual([])
  })

  test('counts Hebrew and Arabic words the same way', function countsEveryScript() {
    const words = splitParagraphs('ערב טוב לכולם\nمساء الخير')

    expect(countAllWords(words)).toBe(5)
  })

  test('counts the words of scripts without spaces', function countsJapanese() {
    // 今日 は とても 良い 天気 です, and 我们 喜欢 音乐.
    expect(countAllWords(splitParagraphs('今日はとても良い天気です。'))).toBe(6)
    expect(countAllWords(splitParagraphs('我们喜欢音乐'))).toBe(3)
  })

  test('estimates them on a phone that can not split words', function estimatesJapanese() {
    vi.stubGlobal('Intl', { ...Intl, Segmenter: undefined })

    const words = countAllWords(splitParagraphs('今日はとても良い天気です。'))

    vi.unstubAllGlobals()

    expect(words).toBe(6)
  })

  test('an edit further on keeps the place', function keepsPlace() {
    const edited = splitParagraphs(
      'One two three four\nfive six\nseven or eight',
    )

    expect(
      findPlaceInNewText({
        place: 5,
        paragraphsBefore: speech,
        paragraphs: edited,
      }),
    ).toBe(5)
  })

  test('another text starts at its beginning', function startsAgain() {
    const shorter = splitParagraphs('Good night')
    const noText = splitParagraphs('')

    for (const paragraphs of [shorter, noText]) {
      expect(
        findPlaceInNewText({ place: 7, paragraphsBefore: speech, paragraphs }),
      ).toBe(0)
    }
  })

  test('an edit of what is being read goes back to that paragraph', function goesBack() {
    const edited = splitParagraphs(
      'One two three four\nfive or six\nseven eight',
    )

    expect(
      findPlaceInNewText({
        place: 5,
        paragraphsBefore: speech,
        paragraphs: edited,
      }),
    ).toBe(4)
  })

  test('holds a very long speech', function holdsLongSpeech() {
    const line = 'word '.repeat(200)
    const longSpeech = splitParagraphs(`${line}\n`.repeat(500))

    expect(countAllWords(longSpeech)).toBe(100_000)
  })
})

describe('the reading line', function describeReadingLine() {
  test('meets the first line at the start and the last line at the end', function staysOnText() {
    expect(readOffset({ ...screen, place: 0 })).toBe(0)
    // All of the 160 pixels but the last line.
    expect(readOffset({ ...screen, place: 8 })).toBe(120)
  })

  test('is halfway a paragraph when half of its words are spoken', function followsWords() {
    expect(readOffset({ ...screen, place: 2 })).toBe(30)
    expect(readOffset({ ...screen, place: 5 })).toBe(75)
  })

  test('a finger that pulls the text finds the same word again', function findsWord() {
    for (const place of [0, 1.5, 4, 5, 7.25, 8]) {
      const offset = readOffset({ ...screen, place })

      expect(readPlaceAtOffset({ ...screen, offset })).toBeCloseTo(place, 6)
    }
  })

  test('a finger can not pull past either end', function staysInText() {
    expect(readPlaceAtOffset({ ...screen, offset: -500 })).toBe(0)
    expect(readPlaceAtOffset({ ...screen, offset: 9000 })).toBe(8)
  })

  test('waits at the start until the text is measured', function waitsForHeights() {
    const unmeasured = { ...screen, heights: new Map<string, number>() }

    expect(readOffset({ ...unmeasured, place: 5 })).toBe(0)
    expect(readPlaceAtOffset({ ...unmeasured, offset: 50 })).toBe(0)
  })

  test('with less motion the text moves line by line', function movesByLines() {
    // Two lines and half a line of air, then one line.
    const twoParagraphs = {
      paragraphs: speech.slice(0, 2),
      heights: new Map([
        ['paragraph-0', 100],
        ['paragraph-2', 40],
      ]),
      lineHeight: 40,
    }

    expect(stopAtLine({ ...twoParagraphs, offset: 30 })).toBe(0)
    expect(stopAtLine({ ...twoParagraphs, offset: 45 })).toBe(40)
    expect(stopAtLine({ ...twoParagraphs, offset: 90 })).toBe(40)
    expect(stopAtLine({ ...twoParagraphs, offset: 100 })).toBe(100)
  })
})

describe('the keyboard', function describeKeys() {
  const reading = { place: 20, wordCount: 100, isRightToLeft: false }

  test('goes on and back, and to both ends', function movesPlace() {
    expect(readPlaceAfterKey({ ...reading, key: 'ArrowRight' })).toBe(25)
    expect(readPlaceAfterKey({ ...reading, key: 'PageDown' })).toBe(0)
    expect(readPlaceAfterKey({ ...reading, key: 'End' })).toBe(100)
  })

  test('from right to left the left arrow goes on', function turnsArrows() {
    const key = 'ArrowLeft'

    expect(readPlaceAfterKey({ ...reading, key, isRightToLeft: true })).toBe(25)
  })
})
