import { describe, expect, test } from 'vitest'

import { readTrailProgress } from './thinking-trail'
import type { ThinkingStepState } from './thinking-trail-sign'
import {
  measureStack,
  pickStackPlace,
  type ThinkingStep,
} from './thinking-trail-step'

function listSteps(...states: ThinkingStepState[]): ThinkingStep[] {
  return states.map(function toStep(state, stepPosition) {
    return { id: `step-${stepPosition}`, kind: 'run', title: 'Step', state }
  })
}

describe('when a trail is done', () => {
  test('works while a step runs or waits', () => {
    expect(readTrailProgress(listSteps('done', 'running'), false)).toBe(
      'working',
    )
    expect(readTrailProgress(listSteps('done', 'waiting'), false)).toBe(
      'working',
    )
  })

  test('works before the first step is known', () => {
    expect(readTrailProgress([], false)).toBe('working')
  })

  test('works between two steps as long as the app says it is busy', () => {
    expect(readTrailProgress(listSteps('done'), true)).toBe('working')
  })

  test('is finished when a failed step was followed by one that worked', () => {
    expect(readTrailProgress(listSteps('failed', 'done'), false)).toBe(
      'finished',
    )
  })

  test('is stopped when the last step failed', () => {
    expect(readTrailProgress(listSteps('done', 'failed'), false)).toBe(
      'stopped',
    )
  })
})

describe('signs in the folded line', () => {
  test('take no room before a step has started', () => {
    expect(measureStack(0)).toBe(0)
  })

  test('take more room with every step, up to the third', () => {
    expect(measureStack(2)).toBeGreaterThan(measureStack(1))
    expect(measureStack(3)).toBeGreaterThan(measureStack(2))
    expect(measureStack(12)).toBe(measureStack(3))
  })

  test('lie on the third place from the third step on', () => {
    expect(pickStackPlace(1)).toBe(1)
    expect(pickStackPlace(2)).toBe(2)
    expect(pickStackPlace(11)).toBe(2)
  })
})
