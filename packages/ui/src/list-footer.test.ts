import { describe, expect, test } from 'vitest'

import { createEndReached, type ListFooterStatus } from './list-footer'

function countLoadsAtTheEnd(status: ListFooterStatus): number {
  let loadCount = 0

  const loadAtTheEnd = createEndReached({
    status,
    onLoadMore: function countLoad() {
      loadCount += 1
    },
  })

  loadAtTheEnd()

  return loadCount
}

function loadsWhenThereIsMore() {
  expect(countLoadsAtTheEnd('idle')).toBe(1)
}

function waitsForThePageOnItsWay() {
  expect(countLoadsAtTheEnd('loading')).toBe(0)
}

function waitsForThePersonAfterAnError() {
  expect(countLoadsAtTheEnd('error')).toBe(0)
}

function stopsWhenEverythingIsSeen() {
  expect(countLoadsAtTheEnd('end')).toBe(0)
}

describe('reaching the end of a list', function describeEndReached() {
  test('loads the next page when there is more', loadsWhenThereIsMore)
  test(
    'does not load twice while a page is on its way',
    waitsForThePageOnItsWay,
  )
  test(
    'does not try again by itself after an error',
    waitsForThePersonAfterAnError,
  )
  test('stops when everything is seen', stopsWhenEverythingIsSeen)
})
