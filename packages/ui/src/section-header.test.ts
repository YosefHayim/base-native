import { describe, expect, it } from 'vitest'

import { englishWords } from './section-header'
import {
  fadeEarly,
  fadeLate,
  findLensLeft,
  placeOpenSearch,
} from './section-header-places'

const row = {
  rowHeight: 60,
  fieldHeight: 36,
  lensLeft: 500,
  isRightToLeft: false,
}

describe('section header', function describeSectionHeader() {
  it('gives the search the whole row on a phone', function wholeRow() {
    const place = placeOpenSearch({ ...row, rowWidth: 340, lensLeft: 200 })

    expect(place).toEqual({ left: 0, right: 340, top: 24, coversTitle: true })
  })

  it('leaves the title alone where there is room', function besideTitle() {
    const place = placeOpenSearch({ ...row, rowWidth: 800 })

    expect(place).toEqual({
      left: 256,
      right: 536,
      top: 12,
      coversTitle: false,
    })
  })

  it('opens the search to the other side from right to left', function mirrored() {
    const place = placeOpenSearch({
      ...row,
      rowWidth: 800,
      isRightToLeft: true,
    })

    expect(place).toMatchObject({ left: 500, right: 780 })
  })

  it('opens the search out of the magnifier beside the button', function lens() {
    const phone = { rowWidth: 340, lensWidth: 36, actionRoom: 44 }

    expect(findLensLeft({ ...phone, isRightToLeft: false })).toBe(260)
    expect(findLensLeft({ ...phone, isRightToLeft: true })).toBe(44)
  })

  it('has faded the old words before the field is half open', function early() {
    expect(fadeEarly(0)).toBe(1)
    expect(fadeEarly(0.4)).toBe(0)
    expect(fadeEarly(1.1)).toBe(0)
  })

  it('shows the hint only once the field is there', function late() {
    expect(fadeLate(0.6)).toBe(0)
    expect(fadeLate(1)).toBe(1)
  })

  it('says how many were found', function saysFound() {
    expect(englishWords.found(3, 24)).toBe('3 of 24')
  })
})
