import { describe, expect, it } from 'vitest'

import {
  carryPlace,
  describeOpenness,
  describeWordLight,
  findPart,
  fitWordSize,
  listBreathParts,
  readRoundLength,
} from './breath-pacer-rhythm'

const sleepParts = listBreathParts({ in: 4, holdFull: 7, out: 8 })

describe('the parts of a round', function describeParts() {
  it('skips a hold that lasts no time', function skipHold() {
    const evenParts = listBreathParts({ in: 5, out: 5 })
    const phases = evenParts.map(function readPhase(part) {
      return part.phase
    })

    expect(phases).toEqual(['in', 'out'])
    expect(readRoundLength(sleepParts)).toBe(19_000)
  })

  it('gives in and out at least a second', function keepMovesSlow() {
    const parts = listBreathParts({ in: 0, holdFull: 2, out: -3 })

    expect(readRoundLength(parts)).toBe(4000)
  })

  it('changes the part exactly when its time is up', function changePart() {
    expect(findPart(sleepParts, 3999).phase).toBe('in')
    expect(findPart(sleepParts, 4000).phase).toBe('holdFull')
    expect(findPart(sleepParts, 19_000).phase).toBe('out')
  })
})

describe('a new pattern in the middle of a breath', function describeCarry() {
  const boxParts = listBreathParts({
    in: 6,
    holdFull: 2,
    out: 6,
    holdEmpty: 2,
  })

  it('keeps the part and how far it has come', function keepShare() {
    const place = carryPlace({
      place: 15_000,
      oldParts: sleepParts,
      newParts: boxParts,
    })

    expect(place).toBe(11_000)
  })

  it('goes on to breathing out when the hold is gone', function leaveHold() {
    const place = carryPlace({
      place: 7000,
      oldParts: sleepParts,
      newParts: listBreathParts({ in: 5, out: 5 }),
    })

    expect(place).toBe(5000)
  })

  it('ends the round when the last hold is gone', function endRound() {
    const place = carryPlace({
      place: 15_000,
      oldParts: boxParts,
      newParts: sleepParts,
    })

    expect(place).toBe(19_000)
  })
})

describe('the shape', function describeShape() {
  it('opens, stays open, and ends as closed as it began', function openAndClose() {
    const { inputRange, outputRange } = describeOpenness(sleepParts)

    function readAt(place: number) {
      return outputRange[inputRange.indexOf(place)]
    }

    expect(readAt(0)).toBe(0)
    expect(readAt(2000)).toBeCloseTo(0.5)
    expect(readAt(4000)).toBe(1)
    expect(readAt(11_000)).toBe(1)
    expect(readAt(19_000)).toBe(0)
  })
})

describe('the word', function describeWord() {
  it('is smaller when any word of the breath is long', function fitWord() {
    expect(fitWordSize(['In', 'Hold', 'Out'], 14)).toBe(14)
    expect(fitWordSize(['Go on now'], 14)).toBe(14)
    expect(fitWordSize(['Ein', 'Durchatmen'], 14)).toBeCloseTo(9.8)
  })

  it('is gone at each change, even in the shortest breath', function fadeWord() {
    const parts = listBreathParts({ in: 1, holdFull: 0.2, out: 1 })
    const { inputRange, outputRange } = describeWordLight(parts)

    const sortedPlaces = inputRange.toSorted(function byPlace(first, second) {
      return first - second
    })

    expect(inputRange).toEqual(sortedPlaces)

    for (const part of parts) {
      expect(outputRange[inputRange.indexOf(part.start)]).toBe(0)
      expect(outputRange[inputRange.indexOf(part.end)]).toBe(0)
    }
  })
})
