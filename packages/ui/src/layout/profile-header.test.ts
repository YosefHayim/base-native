import { describe, expect, it } from 'vitest'

import { englishWords } from './profile-header'
import {
  findNextState,
  findStatePlace,
  readStepFill,
  readTrackEnd,
} from './profile-header-states'

const states = [
  { id: 'new', label: 'New', nextLabel: 'Start baking' },
  { id: 'baking', label: 'Baking', nextLabel: 'Mark as ready' },
  { id: 'paused', label: 'Paused' },
  { id: 'ready', label: 'Ready' },
]

const sizes = { stepWidth: 10, gap: 3 }

describe('profile header', function describeProfileHeader() {
  it('leads to the next state of the list', function nextState() {
    expect(findNextState(states, 0)?.id).toBe('baking')
  })

  it('leads nowhere without words for the button', function noWords() {
    expect(findNextState(states, 2)).toBeNull()
  })

  it('leads nowhere after the last state', function afterTheLast() {
    const onlyState = [{ id: 'new', label: 'New', nextLabel: 'Go on' }]

    expect(findNextState(onlyState, 0)).toBeNull()
  })

  it('starts at the first state when the app names none', function first() {
    expect(findStatePlace(states, undefined)).toBe(0)
    expect(findStatePlace(states, 'sold')).toBe(0)
    expect(findStatePlace(states, 'ready')).toBe(3)
  })

  it('fills every step up to the state and none after it', function fills() {
    const lineEnd = readTrackEnd(1, sizes)

    expect(readStepFill(lineEnd, 0, sizes)).toBe(10)
    expect(readStepFill(lineEnd, 1, sizes)).toBe(10)
    expect(readStepFill(lineEnd, 2, sizes)).toBe(0)
  })

  it('says which step of how many', function saysStep() {
    expect(englishWords.stateAt('Baking', 2, 4)).toBe('Baking, step 2 of 4')
  })
})
