import { describe, expect, it } from 'vitest'

import {
  countPunchesLeft,
  keepHoleCount,
  listNewHoles,
  pickColumns,
  punchNext,
} from './punch-card-rules'

describe('punching a card', () => {
  it('says how many punches are left', () => {
    expect(countPunchesLeft(0, 10)).toBe(10)
    expect(countPunchesLeft(7, 10)).toBe(3)
    expect(countPunchesLeft(10, 10)).toBe(0)
  })

  it('adds one punch at a time', () => {
    expect(punchNext(7, 10)).toBe(8)
  })

  it('never punches a full card again', () => {
    expect(punchNext(10, 10)).toBe(10)
  })

  it('has never less than nothing left, also with too many punches', () => {
    expect(countPunchesLeft(14, 10)).toBe(0)
    expect(countPunchesLeft(-2, 10)).toBe(10)
  })

  it('counts only whole punches', () => {
    expect(countPunchesLeft(7.9, 10)).toBe(3)
  })

  it('has at least one hole', () => {
    expect(keepHoleCount(0)).toBe(1)
  })

  it('is an empty card while the count is no number', () => {
    expect(countPunchesLeft(Number.NaN, 10)).toBe(10)
    expect(keepHoleCount(Number.NaN)).toBe(1)
    expect(keepHoleCount(Number.POSITIVE_INFINITY)).toBe(1)
  })
})

describe('the paper dots', () => {
  it('fall only out of the holes that are new', () => {
    expect(listNewHoles(6, 7)).toEqual([6])
    expect(listNewHoles(6, 9)).toEqual([6, 7, 8])
  })

  it('stay away when a new card begins', () => {
    expect(listNewHoles(10, 0)).toEqual([])
  })
})

describe('the rows of holes', () => {
  it('are full where the number allows it', () => {
    expect(pickColumns(5)).toBe(5)
    expect(pickColumns(8)).toBe(4)
    expect(pickColumns(10)).toBe(5)
    expect(pickColumns(12)).toBe(6)
    expect(pickColumns(20)).toBe(5)
  })

  it('are never wider than six holes, so a finger can still hit one', () => {
    for (let total = 1; total <= 60; total += 1) {
      expect(pickColumns(total)).toBeLessThanOrEqual(6)
    }
  })
})
