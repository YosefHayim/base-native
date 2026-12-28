import { describe, expect, it } from 'vitest'

import {
  fitLevels,
  formatSeconds,
  keepTrimInside,
  readHoldEnd,
  readLatestLevels,
} from './voice-note-rules'

const still = { towardCancel: 0, upward: 0 }

describe('letting go of the record button', () => {
  it('keeps a recording held long enough', () => {
    expect(readHoldEnd({ move: still, heldMilliseconds: 900 })).toBe('keep')
  })

  it('records nothing after a short tap', () => {
    expect(readHoldEnd({ move: still, heldMilliseconds: 150 })).toBe('tooShort')
  })

  it('cancels when slid far enough away', () => {
    const move = { towardCancel: 96, upward: 0 }

    expect(readHoldEnd({ move, heldMilliseconds: 900 })).toBe('cancel')
  })

  it('locks when slid up, even quickly', () => {
    const move = { towardCancel: 0, upward: 68 }

    expect(readHoldEnd({ move, heldMilliseconds: 150 })).toBe('lock')
  })
})

describe('the drawn wave', () => {
  it('never loses a short loud moment', () => {
    expect(fitLevels([0, 0, 1, 0, 0, 0], 2)).toEqual([1, 0])
  })

  it('puts the newest sound at the end while recording', () => {
    expect(readLatestLevels([0.2, 0.4], 3)).toEqual([0, 0.2, 0.4])
    expect(readLatestLevels([0.1, 0.2, 0.3, 0.4], 3)).toEqual([0.2, 0.3, 0.4])
    expect(readLatestLevels([0.1, 0.2], 0)).toEqual([])
  })
})

describe('trimming', () => {
  it('keeps at least one second', () => {
    const trim = { start: 8, end: 2 }

    expect(keepTrimInside({ trim, seconds: 10 })).toEqual({ start: 8, end: 9 })
  })

  it('stays inside a note that got shorter', () => {
    const trim = { start: 6, end: 12 }

    expect(keepTrimInside({ trim, seconds: 5 })).toEqual({ start: 4, end: 5 })
  })
})

it('writes the length as minutes and two digits of seconds', () => {
  expect(formatSeconds(65.8)).toBe('1:05')
})
