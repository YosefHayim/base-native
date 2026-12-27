import { describe, expect, test } from 'vitest'

import { emptyLine, type FactEvent, moveLine } from './fact-line'

function tell(...events: FactEvent[]) {
  return events.reduce(moveLine, emptyLine)
}

const firstRowIsInView: FactEvent[] = [
  { what: 'comes-into-view', scene: 0 },
  { what: 'comes-into-view', scene: 1 },
  { what: 'comes-into-view', scene: 2 },
]

describe('the six scenes take turns', function describeTurns() {
  test('at most two move at the same time', function keepsItCalm() {
    const line = tell(...firstRowIsInView)

    expect(line.playing).toEqual([0, 1])
    expect(line.waiting).toEqual([2])
  })

  test('the next one starts when one ends', function goesOn() {
    const line = tell(...firstRowIsInView, { what: 'ends', scene: 0 })

    expect(line.playing).toEqual([1, 2])
  })

  test('they start in reading order', function readsInOrder() {
    const line = tell(
      ...firstRowIsInView,
      { what: 'comes-into-view', scene: 5 },
      { what: 'comes-into-view', scene: 3 },
      { what: 'ends', scene: 0 },
      { what: 'ends', scene: 1 },
    )

    expect(line.playing).toEqual([2, 3])
  })

  test('a scene starts by itself only once', function rests() {
    const line = tell(
      { what: 'comes-into-view', scene: 4 },
      { what: 'ends', scene: 4 },
      { what: 'leaves-view', scene: 4 },
      { what: 'comes-into-view', scene: 4 },
    )

    expect(line.playing).toEqual([])
    expect(line.waiting).toEqual([])
  })

  test('a scene that nobody sees makes room', function savesWork() {
    const line = tell(...firstRowIsInView, { what: 'leaves-view', scene: 0 })

    expect(line.playing).toEqual([1, 2])
  })

  test('a scene that left halfway plays when it is back', function returns() {
    const line = tell(
      { what: 'comes-into-view', scene: 0 },
      { what: 'leaves-view', scene: 0 },
      { what: 'comes-into-view', scene: 0 },
    )

    expect(line.playing).toEqual([0])
  })
})

describe('touching a scene', function describeTouch() {
  test('it plays again at once', function answers() {
    const line = tell(
      { what: 'comes-into-view', scene: 0 },
      { what: 'ends', scene: 0 },
      { what: 'is-touched', scene: 0 },
    )

    expect(line.playing).toEqual([0])
  })

  test('the one that plays longest makes room', function staysCalm() {
    const line = tell(...firstRowIsInView, { what: 'is-touched', scene: 5 })

    expect(line.playing).toEqual([1, 5])
  })

  test('a scene that plays is not started again', function letsItFinish() {
    const line = tell(...firstRowIsInView, { what: 'is-touched', scene: 0 })

    expect(line.playing).toEqual([0, 1])
  })
})
