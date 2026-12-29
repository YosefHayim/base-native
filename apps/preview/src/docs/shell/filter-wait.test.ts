import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { createFilterWait } from './filter-wait'

beforeEach(function stopTheClock() {
  vi.useFakeTimers()
})

afterEach(function startTheClock() {
  vi.useRealTimers()
})

function watchFilters() {
  const filters: string[] = []

  const filterWait = createFilterWait(function remember(text) {
    filters.push(text)
  })

  return { filters, filterWait }
}

test('the list changes half a second after the last letter', function waitsForTheLastLetter() {
  const { filters, filterWait } = watchFilters()

  filterWait.type('b')
  vi.advanceTimersByTime(400)
  filterWait.type('bu')
  vi.advanceTimersByTime(499)
  expect(filters).toEqual([])

  vi.advanceTimersByTime(1)
  expect(filters).toEqual(['bu'])
})

test('an empty field shows the whole list at once', function clearsAtOnce() {
  const { filters, filterWait } = watchFilters()

  filterWait.type('zzz')
  filterWait.type('')
  expect(filters).toEqual([''])

  vi.advanceTimersByTime(1000)
  expect(filters).toEqual([''])
})

test('Enter filters at once and only once', function filtersOnEnter() {
  const { filters, filterWait } = watchFilters()

  filterWait.type('button')
  filterWait.filterNow('button')
  expect(filters).toEqual(['button'])

  vi.advanceTimersByTime(1000)
  expect(filters).toEqual(['button'])
})
