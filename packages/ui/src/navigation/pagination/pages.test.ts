import { describe, expect, test } from 'vitest'

import { findOpenPage } from './pages'

const PAGES_WITH_A_BREAK = ['1', '2', '3', '10']

describe('the page that pagination keeps itself', function describeOwnPage() {
  test('is the first one until somebody picks another', function startFirst() {
    const page = findOpenPage({
      pickedLabel: undefined,
      pageLabels: ['1', '2', '3'],
      hasHiddenPages: false,
    })

    expect(page).toBe('1')
  })

  test('is the last one left when the picked page is gone', function goToLast() {
    const page = findOpenPage({
      pickedLabel: '5',
      pageLabels: ['1', '2', '3'],
      hasHiddenPages: false,
    })

    expect(page).toBe('3')
  })

  test('stays on a page behind the three dots', function keepHiddenPage() {
    const page = findOpenPage({
      pickedLabel: '4',
      pageLabels: PAGES_WITH_A_BREAK,
      hasHiddenPages: true,
    })

    expect(page).toBe('4')
  })

  test('is none while the list is empty', function keepNone() {
    const page = findOpenPage({
      pickedLabel: '2',
      pageLabels: [],
      hasHiddenPages: true,
    })

    expect(page).toBe('')
  })
})
