import { describe, expect, it } from 'vitest'

import { countFoldedCrumbs, guessFoldedCrumbs } from './breadcrumb-fold'

const foldButtonWidth = 44

describe('breadcrumb', function describeBreadcrumb() {
  it('shows the whole trail when it fits exactly', function wholeTrail() {
    const foldedCount = countFoldedCrumbs({
      crumbWidths: [100, 100, 100],
      roomWidth: 300,
      foldButtonWidth,
    })

    expect(foldedCount).toBe(0)
  })

  it('folds only as many pages as it must, from the start', function foldsFromStart() {
    const foldedCount = countFoldedCrumbs({
      crumbWidths: [100, 100, 100, 100],
      roomWidth: 344,
      foldButtonWidth,
    })

    expect(foldedCount).toBe(1)
  })

  it('counts the room that the button for earlier pages takes', function countsButton() {
    const foldedCount = countFoldedCrumbs({
      crumbWidths: [100, 100, 100, 100],
      roomWidth: 343,
      foldButtonWidth,
    })

    expect(foldedCount).toBe(2)
  })

  it('never folds the page people are on', function keepsThisPage() {
    const longTrail = countFoldedCrumbs({
      crumbWidths: [80, 90, 900],
      roomWidth: 200,
      foldButtonWidth,
    })
    const onePage = countFoldedCrumbs({
      crumbWidths: [900],
      roomWidth: 200,
      foldButtonWidth,
    })

    expect(longTrail).toBe(2)
    expect(onePage).toBe(0)
  })

  it('starts with this page and the one before it', function firstPicture() {
    expect(guessFoldedCrumbs(5)).toBe(3)
    expect(guessFoldedCrumbs(1)).toBe(0)
  })
})
