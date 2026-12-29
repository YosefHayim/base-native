import { describe, expect, it } from 'vitest'

import {
  findEarlierStart,
  findNextStart,
  findPlace,
  listIntervalStarts,
  planRounds,
  readMillisecondsToNextSecond,
  readPassedSeconds,
  readRingShare,
  sumSeconds,
} from './interval-timer-plan'

const steps = planRounds({ prepare: 10, work: 40, rest: 20, rounds: 3 })

const NOON = Date.UTC(2027, 2, 8, 12)

describe('the plan of a workout', () => {
  it('has no rest after the last round', () => {
    const kinds = steps.map(function readKind(step) {
      return step.kind
    })

    expect(kinds).toEqual(['prepare', 'work', 'rest', 'work', 'rest', 'work'])
    expect(sumSeconds(steps)).toBe(170)
  })

  it('leaves out a step without time', () => {
    const plan = planRounds({ prepare: 0, work: 30, rest: 0, rounds: 2 })

    expect(plan).toEqual([
      { kind: 'work', seconds: 30 },
      { kind: 'work', seconds: 30 },
    ])
  })
})

describe('the clock', () => {
  it('stands still while the timer is paused', () => {
    expect(readPassedSeconds({ seconds: 25, startedAt: null }, NOON)).toBe(25)
  })

  it('goes on while the phone sleeps', () => {
    const run = { seconds: 5, startedAt: NOON }

    expect(readPassedSeconds(run, NOON + 60_000)).toBe(65)
  })

  it('never goes back when the clock of the phone is set back', () => {
    const run = { seconds: 5, startedAt: NOON }

    expect(readPassedSeconds(run, NOON - 60_000)).toBe(5)
  })

  it('wakes when the shown second changes', () => {
    expect(readMillisecondsToNextSecond(12.25)).toBe(250)
    expect(readMillisecondsToNextSecond(12)).toBe(1000)
  })
})

describe('the place in the workout', () => {
  it('starts the next step exactly at the end of the one before', () => {
    expect(findPlace(steps, 49.9).step?.kind).toBe('work')
    expect(findPlace(steps, 50)).toMatchObject({
      step: { kind: 'rest' },
      nextStep: { kind: 'work' },
      secondsLeft: 20,
      round: 1,
    })
  })

  it('counts a round from the start of its work', () => {
    expect(findPlace(steps, 5).round).toBe(0)
    expect(findPlace(steps, 70).round).toBe(2)
  })

  it('is finished after the last step', () => {
    expect(findPlace(steps, 170).isFinished).toBe(true)
    expect(findPlace(steps, 169).isFinished).toBe(false)
  })
})

describe('skipping', () => {
  it('goes to the start of the next step', () => {
    expect(findNextStart(steps, 23)).toBe(50)
  })

  it('goes back to the start of this step', () => {
    expect(findEarlierStart(steps, 30)).toBe(10)
  })

  it('goes back one step more when this one has just begun', () => {
    expect(findEarlierStart(steps, 51)).toBe(10)
    expect(findEarlierStart(steps, 1)).toBe(0)
  })
})

describe('the times for notifications', () => {
  it('lists only what is still to come, and the end', () => {
    const starts = listIntervalStarts(steps, { seconds: 60, startedAt: NOON })

    expect(starts.slice(0, -1)).toEqual([
      { step: steps[3], at: NOON + 10_000 },
      { step: steps[4], at: NOON + 50_000 },
      { step: steps[5], at: NOON + 70_000 },
    ])
    expect(starts.at(-1)).toEqual({ step: undefined, at: NOON + 110_000 })
  })

  it('lists nothing while the timer is paused', () => {
    expect(listIntervalStarts(steps, { seconds: 60, startedAt: null })).toEqual(
      [],
    )
  })
})

describe('the ring', () => {
  it('runs empty in work and fills again in rest', () => {
    expect(readRingShare({ kind: 'work', seconds: 40 }, 10)).toBe(0.25)
    expect(readRingShare({ kind: 'rest', seconds: 20 }, 5)).toBe(0.75)
  })
})
