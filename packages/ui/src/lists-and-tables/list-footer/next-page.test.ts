import { describe, expect, test } from 'vitest'

import { shouldAskForNextPage } from './list-footer-next-page'

const nearTheEnd = {
  status: 'idle',
  scrolledDown: 700,
  visibleHeight: 500,
  contentHeight: 1400,
  distance: 300,
  hasAsked: false,
  heightWhenAsked: 900,
  isScrolling: true,
} as const

describe('loading the next page by itself', function describeNextPage() {
  test('asks shortly before the end', function asks() {
    expect(shouldAskForNextPage(nearTheEnd)).toBe(true)
  })

  test('does not ask while the end is far away', function waits() {
    expect(shouldAskForNextPage({ ...nearTheEnd, scrolledDown: 100 })).toBe(
      false,
    )
  })

  test('asks once, also before the app says it is loading', function asksOnce() {
    expect(shouldAskForNextPage({ ...nearTheEnd, hasAsked: true })).toBe(false)
  })

  test('waits for the retry button after a failure', function waitsForRetry() {
    expect(shouldAskForNextPage({ ...nearTheEnd, status: 'error' })).toBe(false)
  })

  test('stops at the end', function stops() {
    expect(shouldAskForNextPage({ ...nearTheEnd, status: 'end' })).toBe(false)
  })

  test('an answer without new rows asks again only when someone scrolls', function avoidsLoop() {
    const nothingNew = { ...nearTheEnd, heightWhenAsked: 1400 }

    expect(shouldAskForNextPage({ ...nothingNew, isScrolling: false })).toBe(
      false,
    )
    expect(shouldAskForNextPage(nothingNew)).toBe(true)
  })

  test('asks at once when the first page does not fill the screen', function fillsScreen() {
    const shortList = {
      ...nearTheEnd,
      scrolledDown: 0,
      contentHeight: 200,
      heightWhenAsked: null,
      isScrolling: false,
    }

    expect(shouldAskForNextPage(shortList)).toBe(true)
  })

  test('waits until the list is measured', function waitsForSize() {
    expect(shouldAskForNextPage({ ...nearTheEnd, visibleHeight: 0 })).toBe(
      false,
    )
  })
})
