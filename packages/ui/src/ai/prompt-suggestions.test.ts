import { describe, expect, it } from 'vitest'

import { hasMoreToShow, pickNextOffset } from './prompt-suggestions-scroll'

describe('the button that shows more questions', () => {
  it('is there only while questions are hidden at the end', () => {
    const row = { rowWidth: 300, contentWidth: 700 }

    expect(hasMoreToShow({ ...row, offset: 0 })).toBe(true)
    expect(hasMoreToShow({ ...row, offset: 399.5 })).toBe(false)
    expect(hasMoreToShow({ offset: 0, rowWidth: 300, contentWidth: 200 })).toBe(
      false,
    )
  })

  it('keeps part of what was seen and stops at the end', () => {
    const row = { rowWidth: 300, contentWidth: 700 }

    expect(pickNextOffset({ ...row, offset: 0 })).toBeLessThan(300)
    expect(pickNextOffset({ ...row, offset: 300 })).toBe(400)
  })
})
