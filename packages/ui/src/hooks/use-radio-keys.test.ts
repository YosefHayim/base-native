import { describe, expect, it } from 'vitest'

import { readRadioNeighbor, readRadioStep } from './use-radio-keys'

const ids = ['alder', 'birch', 'cedar']

describe('arrow keys in a group with one choice', function describeKeys() {
  it('goes round from the last one to the first', function goesRound() {
    expect(readRadioNeighbor({ ids, fromId: 'cedar', step: 1 })).toBe('alder')
    expect(readRadioNeighbor({ ids, fromId: 'alder', step: -1 })).toBe('cedar')
  })

  it('starts at the first one when the place is unknown', function start() {
    expect(readRadioNeighbor({ ids, fromId: 'gone', step: -1 })).toBe('alder')
    expect(readRadioNeighbor({ ids: [], fromId: 'gone', step: 1 })).toBeNull()
  })

  it('turns left and right around from right to left', function mirrors() {
    expect(readRadioStep('ArrowRight', false)).toBe(1)
    expect(readRadioStep('ArrowRight', true)).toBe(-1)
    expect(readRadioStep('ArrowLeft', true)).toBe(1)
    expect(readRadioStep('ArrowDown', true)).toBe(1)
    expect(readRadioStep('Enter', false)).toBeNull()
  })
})
