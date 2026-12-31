import { describe, expect, test } from 'vitest'

import {
  findHeavierSide,
  moveWeight,
  nameWeights,
  readLead,
  readSideOfKey,
  readTip,
  type ScaleSide,
  type ScaleWeight,
  stackPiles,
  sumSides,
} from './weighing-scale-rules'

function weigh(id: string, weight: number, side: ScaleSide): ScaleWeight {
  return { id, label: id, weight, side }
}

describe('the beam', function describeBeam() {
  test('stands level when nothing is on it', function restsEmpty() {
    expect(readTip(sumSides([]))).toBe(0)
  })

  test('stands level when both sides weigh the same', function restsEven() {
    const weights = [
      weigh('rent', 2, 'start'),
      weigh('friends', 1, 'start'),
      weigh('salary', 3, 'end'),
    ]

    expect(readTip(sumSides(weights))).toBe(0)
    expect(findHeavierSide(sumSides(weights))).toBe(null)
  })

  test('counts the sum of the weights, not how many there are', function countsSum() {
    const weights = [
      weigh('rent', 1, 'start'),
      weigh('friends', 1, 'start'),
      weigh('salary', 5, 'end'),
    ]

    expect(sumSides(weights)).toEqual({ start: 2, end: 5 })
    expect(findHeavierSide(sumSides(weights))).toBe('end')
    expect(readTip(sumSides(weights))).toBeGreaterThan(0)
  })

  test('tips to the start side when that is heavier', function tipsToStart() {
    expect(readTip({ start: 5, end: 2 })).toBeLessThan(0)
  })

  test('tips further the larger the difference is', function tipsFurther() {
    const smallTip = readTip({ start: 4, end: 5 })
    const largeTip = readTip({ start: 1, end: 5 })

    expect(largeTip).toBeGreaterThan(smallTip)
  })

  test('still shows one grain among a million', function showsOneGrain() {
    expect(readTip({ start: 1_000_000, end: 1_000_001 })).toBeGreaterThan(5)
  })

  test('hangs all the way down when only one side holds something', function hangsDown() {
    expect(readTip({ start: 0, end: 900_000 })).toBe(100)
  })

  test('is level with decimals that add up to the same', function forgivesDecimals() {
    const weights = [
      weigh('salt', 0.1, 'start'),
      weigh('sugar', 0.2, 'start'),
      weigh('flour', 0.3, 'end'),
    ]

    expect(readTip(sumSides(weights))).toBe(0)
  })

  test('takes a missing or negative amount as weightless', function ignoresNonsense() {
    const weights = [
      weigh('nothing', Number.NaN, 'start'),
      weigh('balloon', -4, 'start'),
      weigh('stone', 1, 'end'),
    ]

    expect(sumSides(weights)).toEqual({ start: 0, end: 1 })
  })

  test('says by how much one side leads', function saysLead() {
    expect(readLead({ start: 0.3, end: 0.1 })).toBe(0.2)
  })
})

describe('moving a weight', function describeMoves() {
  const weights = [
    weigh('rent', 2, 'start'),
    weigh('friends', 1, 'start'),
    weigh('salary', 3, 'end'),
  ]

  test('takes it off one side and puts it on top of the other', function landsOnTop() {
    const moved = moveWeight({ weights, key: 'rent', side: 'end' })
    const standsAt = stackPiles({ weights: moved, heightOf: () => 10 })

    expect(sumSides(moved)).toEqual({ start: 1, end: 5 })
    expect(standsAt.get('salary')).toBe(0)
    expect(standsAt.get('rent')).toBe(10)
    expect(standsAt.get('friends')).toBe(0)
  })

  test('changes nothing when it is already there', function staysThere() {
    expect(moveWeight({ weights, key: 'rent', side: 'start' })).toEqual(weights)
  })

  test('two weights with the same id are both kept, and only one moves', function keepsTwins() {
    const twins = [
      weigh('coffee', 2, 'start'),
      weigh('coffee', 3, 'start'),
      weigh('tea', 1, 'end'),
    ]
    const [, secondCoffee] = nameWeights(twins)
    const key = secondCoffee?.key ?? ''
    const moved = moveWeight({ weights: twins, key, side: 'end' })

    expect(moved).toHaveLength(3)
    expect(sumSides(moved)).toEqual({ start: 2, end: 4 })
  })

  test('an arrow key points at the pan, also from right to left', function followsArrow() {
    expect(readSideOfKey('ArrowRight', false)).toBe('end')
    expect(readSideOfKey('ArrowRight', true)).toBe('start')
    expect(readSideOfKey('a', false)).toBe(null)
  })
})
