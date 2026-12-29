import { describe, expect, it } from 'vitest'

import {
  keepSeats,
  listStampsOnPage,
  type OpenBook,
  receiveStamps,
} from './passport-stamps-book'
import {
  canStandInRing,
  countPages,
  describeStamp,
  findPageOfStamp,
  fitWords,
  measureWords,
  type PassportStamp,
  pickInk,
  pickShape,
  readStampLie,
} from './passport-stamps-rules'

function makeStamps(count: number): PassportStamp[] {
  return [...Array(count).keys()].map(function makeStamp(index) {
    return { id: `visit-${index}`, place: `Place ${index}`, date: '1 May' }
  })
}

const openBook: OpenBook = {
  seats: ['a', 'b'],
  page: 0,
  turning: null,
  landings: [],
  chosenId: null,
}

function changeStamps(book: OpenBook, stampIds: readonly string[]): OpenBook {
  return receiveStamps({ book, stampIds, isMotionReduced: false })
}

function readId({ id }: PassportStamp): string {
  return id
}

function readStamp({ stamp }: { stamp: PassportStamp }): PassportStamp {
  return stamp
}

describe('the pages of a passport', () => {
  it('begin with one empty page', () => {
    expect(countPages(0)).toBe(1)
    expect(listStampsOnPage([], [], 0)).toEqual([])
  })

  it('hold six stamps each, and the seventh opens a new page', () => {
    expect(countPages(6)).toBe(1)
    expect(countPages(7)).toBe(2)
    expect(findPageOfStamp(5)).toBe(0)
    expect(findPageOfStamp(6)).toBe(1)
  })

  it('show every stamp once and in order', () => {
    const stamps = makeStamps(8)
    const seats = stamps.map(readId)

    expect(listStampsOnPage(seats, stamps, 0).map(readStamp)).toEqual(
      stamps.slice(0, 6),
    )
    expect(listStampsOnPage(seats, stamps, 1).map(readStamp)).toEqual(
      stamps.slice(6),
    )
  })
})

describe('a stamp that is taken away', () => {
  it('leaves a gap, so the others stay where they are', () => {
    expect(keepSeats(['a', 'b', 'c'], ['a', 'c'])).toEqual(['a', null, 'c'])
    expect(keepSeats(['a', null, 'c'], ['a', 'c', 'd'])).toEqual([
      'a',
      null,
      'c',
      'd',
    ])
  })

  it('makes room again when it was the last', () => {
    expect(keepSeats(['a', 'b', 'c'], ['a'])).toEqual(['a'])
  })

  it('leaves nothing behind when another book is shown', () => {
    expect(keepSeats(['a', 'b'], ['x', 'y', 'z'])).toEqual(['x', 'y', 'z'])
  })

  it('is no longer chosen, and a chosen one that stays still is', () => {
    const book = { ...openBook, chosenId: 'a' }

    expect(changeStamps(book, ['b']).chosenId).toBe(null)
    expect(changeStamps(book, ['a']).chosenId).toBe('a')
  })
})

describe('a stamp that is coming down', () => {
  const landingOfB = { stampId: 'b', landsAfter: 0 }
  const book = { ...openBook, landings: [landingOfB] }

  it('goes on when the next one arrives', () => {
    const { landings } = changeStamps(book, ['a', 'b', 'c'])

    expect(landings).toContain(landingOfB)
    expect(landings).toHaveLength(2)
  })

  it('goes on when another one is taken away', () => {
    expect(changeStamps(book, ['b']).landings).toEqual([landingOfB])
  })

  it('stops when it is taken away itself', () => {
    expect(changeStamps(book, ['a']).landings).toEqual([])
  })

  it('waits until a full page has turned', () => {
    const fullBook = { ...openBook, seats: ['a', 'b', 'c', 'd', 'e', 'f'] }
    const stampIds = [...fullBook.seats, 'g']
    const { page, turning, landings } = changeStamps(fullBook, stampIds)

    expect(page).toBe(1)
    expect(turning).toEqual({ page: 0, goes: 'forward' })
    expect(landings).toEqual([{ stampId: 'g', landsAfter: 560 }])
  })
})

describe('a stamp on the page', () => {
  it('always lies the same way, whatever is added after it', () => {
    const [firstStamp] = makeStamps(1)
    const [sameStampLater] = makeStamps(9)

    expect(readStampLie(firstStamp?.id ?? '')).toEqual(
      readStampLie(sameStampLater?.id ?? ''),
    )
  })

  it('lies in its own way', () => {
    const turns = makeStamps(12).map(function readTurn({ id }) {
      return readStampLie(id).turn
    })

    expect(new Set(turns).size).toBeGreaterThan(9)
  })

  it('is never turned so far that it is hard to read', () => {
    for (const { id } of makeStamps(300)) {
      expect(Math.abs(readStampLie(id).turn)).toBeLessThanOrEqual(15)
    }
  })

  it('keeps the shape and ink that the app chose', () => {
    const stamp: PassportStamp = {
      id: 'visit',
      place: 'Porto',
      date: '1 May',
      shape: 'triangle',
      ink: 'red',
    }

    expect(pickShape(stamp)).toBe('triangle')
    expect(pickInk(stamp)).toBe('red')
  })
})

describe('the words on a stamp', () => {
  it('are said whole, without gaps for what is missing', () => {
    const stamp = { id: 'visit', place: 'Porto', date: '1 May' }

    expect(describeStamp(stamp)).toBe('Porto, 1 May')
    expect(describeStamp({ ...stamp, region: 'Portugal' })).toBe(
      'Porto, Portugal, 1 May',
    )
  })

  it('always fit into the room of the stamp', () => {
    const names = [
      'PORTO',
      'SAN CRISTÓBAL DE LAS CASAS',
      'LLANFAIRPWLLGWYNGYLLGOGERYCHWYRNDROBWLLLLANTYSILIOGOGOGOCH',
      '東京都千代田区丸の内一丁目',
      'גבעת שמואל והסביבה הקרובה',
    ]

    for (const name of names) {
      const { lines, fontSize } = fitWords(name, {
        width: 70,
        largest: 17,
        smallest: 9,
        mostLines: 2,
      })

      expect(fontSize).toBeGreaterThanOrEqual(9)

      for (const line of lines) {
        expect(measureWords(line) * fontSize).toBeLessThanOrEqual(71)
      }
    }
  })

  it('are cut with a sign that more follows', () => {
    const { lines } = fitWords('LLANFAIRPWLLGWYNGYLLGOGERYCHWYRNDROBWLLL', {
      width: 70,
      largest: 17,
      smallest: 9,
      mostLines: 2,
    })

    expect(lines).toHaveLength(1)
    expect(lines[0]?.endsWith('…')).toBe(true)
  })

  it('go around a ring only when each letter can stand alone', () => {
    expect(canStandInRing('PORTUGAL')).toBe(true)
    expect(canStandInRing('المغرب')).toBe(false)
    expect(canStandInRing('ישראל')).toBe(false)
    expect(canStandInRing('')).toBe(false)
    expect(canStandInRing('SOUTH GEORGIA AND THE SANDWICH ISLANDS')).toBe(false)
  })
})
