import { describe, expect, test } from 'vitest'

import {
  findBiggestDrop,
  measureSteps,
  writeNeckPath,
  writeShare,
} from './funnel-chart-steps'

const checkout = [
  { name: 'Shop', amount: 1000 },
  { name: 'Basket', amount: 400 },
  { name: 'Address', amount: 300 },
  { name: 'Paid', amount: 90 },
]

describe('what is left at each step', function describeSteps() {
  test('compares with the first step and with the one before', function run() {
    const [shop, basket, address] = measureSteps(checkout)

    expect(shop).toMatchObject({ shareOfFirst: 1, shareOfBefore: null })
    expect(basket).toMatchObject({ shareOfFirst: 0.4, lostBefore: 600 })
    expect(address).toMatchObject({ shareOfFirst: 0.3, shareOfBefore: 0.75 })
  })

  test('shows nothing instead of breaking when nobody came', function run() {
    const nobody = measureSteps([
      { name: 'Shop', amount: 0 },
      { name: 'Paid', amount: 0 },
    ])

    expect(nobody[1]).toMatchObject({ shareOfFirst: 0, shareOfBefore: 0 })
    expect(findBiggestDrop(nobody)).toBeNull()
  })
})

describe('the biggest drop', function describeDrop() {
  test('is where the smallest share goes on, not the most people', function run() {
    const gift = { name: 'Gift', amount: 80 }
    const withGift = measureSteps([...checkout, gift])

    expect(findBiggestDrop(withGift)?.name).toBe('Paid')
  })

  test('is nowhere when everybody goes on', function run() {
    const everybody = measureSteps([
      { name: 'Invited', amount: 12 },
      { name: 'Joined', amount: 12 },
    ])

    expect(findBiggestDrop(everybody)).toBeNull()
  })
})

describe('shares in words', function describeShares() {
  test('never rounds a few to nobody, or almost all to all', function run() {
    expect(writeShare(0.004)).toBe('<1%')
    expect(writeShare(0.997)).toBe('>99%')
    expect(writeShare(0)).toBe('0%')
    expect(writeShare(1)).toBe('100%')
    expect(writeShare(0.426)).toBe('43%')
  })
})

describe('the shape between two steps', function describeNeck() {
  test('begins as wide as the step above and ends as the one below', function run() {
    const path = writeNeckPath({
      center: 100,
      top: 40,
      bottom: 60,
      topWidth: 200,
      bottomWidth: 80,
    })

    expect(path).toBe(
      'M 0 40 C 0 50 60 50 60 60 L 140 60 C 140 50 200 50 200 40 Z',
    )
  })
})
