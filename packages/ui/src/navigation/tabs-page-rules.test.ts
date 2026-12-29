import { describe, expect, test } from 'vitest'

import {
  choosePage,
  isOnWholePage,
  listPagesToOpen,
  readPagePosition,
  readScrollOfPage,
} from './tabs-page-rules'

const leftToRight = { pageCount: 4, pageWidth: 300, isRightToLeft: false }
const rightToLeft = { pageCount: 4, pageWidth: 300, isRightToLeft: true }

describe('swiping between pages', function describePages() {
  test('halfway between two pages is a half', function readsHalf() {
    expect(readPagePosition(450, leftToRight)).toBe(1.5)
  })

  test('the first page of a right-to-left app is at the far right', function readsRightToLeft() {
    expect(readPagePosition(900, rightToLeft)).toBe(0)
    expect(readScrollOfPage(0, rightToLeft)).toBe(900)
    expect(readScrollOfPage(1, leftToRight)).toBe(300)
  })

  test('nothing is measured yet, so it stands on the first page', function waitsForWidth() {
    const unmeasured = { ...leftToRight, pageWidth: 0 }

    expect(readPagePosition(120, unmeasured)).toBe(0)
  })

  test('a finger that rests in the middle keeps the chosen page', function keepsPage() {
    const middle = { position: 1.5, pageCount: 4 }

    expect(choosePage({ ...middle, chosenPage: 1 })).toBe(1)
    expect(choosePage({ ...middle, chosenPage: 2 })).toBe(2)
  })

  test('a page is chosen a little after halfway', function choosesNext() {
    expect(choosePage({ position: 1.65, chosenPage: 1, pageCount: 4 })).toBe(2)
  })

  test('pulling past the last page stays on the last page', function staysOnLast() {
    expect(choosePage({ position: 3.7, chosenPage: 2, pageCount: 4 })).toBe(3)
  })

  test('a page counts as reached only when it stands still in place', function knowsWhole() {
    expect(isOnWholePage(2.001)).toBe(true)
    expect(isOnWholePage(2.3)).toBe(false)
  })

  test('only the selected page and its neighbors are drawn', function opensNear() {
    expect(listPagesToOpen(0, 4)).toEqual([0, 1])
    expect(listPagesToOpen(2, 4)).toEqual([1, 2, 3])
  })
})
