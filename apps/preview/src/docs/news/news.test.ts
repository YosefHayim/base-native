import { afterEach, describe, expect, test, vi } from 'vitest'

import {
  CLOSED_NEWS_KEY,
  newsMessages,
  pickNextId,
  pickShownNews,
  writeEarlyNewsScript,
} from './news'

const winterOffer = { id: 'winter', from: '2027-01-10', until: '2027-01-20' }
const newScreens = { id: 'screens', from: '2027-01-01', until: '2027-03-01' }
const messages = [winterOffer, newScreens]

const beforeTheOffer = new Date('2027-01-09T23:59:00Z')
const duringTheOffer = new Date('2027-01-10T00:00:00Z')
const afterTheOffer = new Date('2027-01-20T00:00:00Z')

function readIds(now: Date, closedIds: readonly string[]) {
  return pickShownNews(messages, now, closedIds).map(function readId({ id }) {
    return id
  })
}

describe('the news bar', function describeNews() {
  afterEach(function forgetPage() {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('a message shows only between its two dates', function keepsToDates() {
    expect(readIds(beforeTheOffer, [])).toEqual(['screens'])
    expect(readIds(duringTheOffer, [])).toEqual(['winter', 'screens'])
    expect(readIds(afterTheOffer, [])).toEqual(['screens'])
  })

  test('a closed message stays closed, and a newer one shows', function staysClosed() {
    expect(readIds(beforeTheOffer, ['screens'])).toEqual([])
    expect(readIds(duringTheOffer, ['screens'])).toEqual(['winter'])
  })

  test('after the last message comes the first one again', function goesAround() {
    expect(pickNextId(['winter', 'screens'], 'winter')).toBe('screens')
    expect(pickNextId(['winter', 'screens'], 'screens')).toBe('winter')
  })

  test('every message has its own id, and ends after it starts', function hasValidDates() {
    const ids = newsMessages.map(function readId({ id }) {
      return id
    })

    expect(new Set(ids).size).toBe(ids.length)

    for (const { from, until } of newsMessages) {
      expect(new Date(from).getTime()).toBeLessThan(new Date(until).getTime())
    }
  })

  test.each([
    { now: beforeTheOffer, closedIds: '', shown: 'screens' },
    { now: duringTheOffer, closedIds: '', shown: 'winter' },
    { now: duringTheOffer, closedIds: 'winter', shown: 'screens' },
    { now: duringTheOffer, closedIds: 'winter,screens', shown: 'none' },
  ])(
    'the first drawing already shows $shown when "$closedIds" is closed',
    function decidesEarly({ now, closedIds, shown }) {
      const setAttribute = vi.fn()

      vi.useFakeTimers({ now })
      vi.stubGlobal('document', { documentElement: { setAttribute } })
      vi.stubGlobal('localStorage', {
        getItem(key: string) {
          return key == CLOSED_NEWS_KEY ? closedIds : null
        },
      })

      const runEarly = new Function(writeEarlyNewsScript(messages))

      runEarly()

      expect(setAttribute).toHaveBeenCalledWith('data-news', shown)
    },
  )
})
