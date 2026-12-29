import { describe, expect, it } from 'vitest'

import {
  canStandInRing,
  countPages,
  describeStamp,
  findPageOfStamp,
  fitWords,
  listNewStamps,
  listStampsOnPage,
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

describe('the pages of a passport', () => {
  it('begin with one empty page', () => {
    expect(countPages(0)).toBe(1)
    expect(listStampsOnPage([], 0)).toEqual([])
  })

  it('hold six stamps each, and the seventh opens a new page', () => {
    expect(countPages(6)).toBe(1)
    expect(countPages(7)).toBe(2)
    expect(findPageOfStamp(5)).toBe(0)
    expect(findPageOfStamp(6)).toBe(1)
  })

  it('show every stamp once and in order', () => {
    const stamps = makeStamps(8)

    expect(listStampsOnPage(stamps, 0)).toEqual(stamps.slice(0, 6))
    expect(listStampsOnPage(stamps, 1)).toEqual(stamps.slice(6))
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

describe('new stamps', () => {
  it('are the ones that were not there before', () => {
    const stamps = makeStamps(3)
    const newStamps = listNewStamps(['visit-0', 'visit-1'], stamps)

    expect(newStamps).toEqual([stamps[2]])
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
