import { describe, expect, it } from 'vitest'

import { readNeighborId, toggleChoice } from './choice-card-order'

const choices = [
  { id: 'light' },
  { id: 'busy', disabled: true },
  { id: 'open' },
]

describe('choice cards', function describeChoices() {
  it('arrows skip a disabled card', function checkSkip() {
    const nextId = readNeighborId({ choices, fromId: 'light', direction: 1 })

    expect(nextId).toBe('open')
  })

  it('arrows go round the ends', function checkRound() {
    const nextId = readNeighborId({ choices, fromId: 'light', direction: -1 })

    expect(nextId).toBe('open')
  })

  it('keeps several choices in the order of the cards', function checkOrder() {
    const chosenIds = toggleChoice({
      choices,
      chosenIds: ['open'],
      pressedId: 'light',
    })

    expect(chosenIds).toEqual(['light', 'open'])
  })

  it('a second press takes a choice away', function checkRemoval() {
    const chosenIds = toggleChoice({
      choices,
      chosenIds: ['light', 'open'],
      pressedId: 'light',
    })

    expect(chosenIds).toEqual(['open'])
  })
})
