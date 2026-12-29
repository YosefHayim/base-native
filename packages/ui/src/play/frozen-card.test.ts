import { describe, expect, test } from 'vitest'

import { moveFrost, readGrownShare } from './frozen-card-rules'

const frozen = { growth: 1, rub: 0 }
const clear = { growth: 0, rub: 0 }

describe('frost on a card', () => {
  test('it takes its time to creep over and is gone sooner', () => {
    const freezing = moveFrost({ pose: clear, goal: frozen, seconds: 0.5 })
    const thawing = moveFrost({ pose: frozen, goal: clear, seconds: 0.5 })

    expect(freezing.growth).toBeGreaterThan(0)
    expect(freezing.growth).toBeLessThan(0.5)
    expect(1 - thawing.growth).toBeGreaterThan(freezing.growth)
  })

  test('it stops at the edges of the card', () => {
    expect(moveFrost({ pose: clear, goal: frozen, seconds: 60 })).toEqual(
      frozen,
    )
    expect(moveFrost({ pose: frozen, goal: clear, seconds: 60 })).toEqual(clear)
  })

  test('a rubbed trace freezes over once the finger is gone', () => {
    const rubbed = { growth: 1, rub: 1 }
    const soonAfter = moveFrost({ pose: rubbed, goal: frozen, seconds: 0.2 })
    const later = moveFrost({ pose: rubbed, goal: frozen, seconds: 5 })

    expect(soonAfter.rub).toBeGreaterThan(0.5)
    expect(later).toEqual(frozen)
  })

  test('twigs grow after the stems they stand on, and all are whole in the end', () => {
    expect(readGrownShare(0.2, 0)).toBeGreaterThan(readGrownShare(0.2, 0.16))
    expect(readGrownShare(0.2, 0.5)).toBe(0)
    expect(readGrownShare(1, 0.5)).toBe(1)
  })
})
