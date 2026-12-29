import { describe, expect, test } from 'vitest'

import { countShownLetters, isLastStep, moveOn, typeFor } from './typewriter'

const firstStep = { lineIndex: 0, letterCount: 0, isErasing: false }

function typeForSteps(letterCounts: readonly number[], isLooping: boolean) {
  const shownSteps = ['line 0: 0']
  let step = firstStep

  while (shownSteps.length < 12) {
    if (isLastStep(step, { letterCounts, isLooping })) {
      return shownSteps
    }

    step = moveOn(step, { letterCounts, isLooping })
    shownSteps.push(`line ${step.lineIndex}: ${step.letterCount}`)
  }

  return shownSteps
}

describe('a typewriter', function describeTypewriter() {
  test('types line after line and stops at the last letter', function stops() {
    expect(typeForSteps([2, 1], false)).toEqual([
      'line 0: 0',
      'line 0: 1',
      'line 0: 2',
      'line 1: 0',
      'line 1: 1',
    ])
  })

  test('erases a line before the next one when it loops', function erases() {
    expect(typeForSteps([2, 1], true)).toEqual([
      'line 0: 0',
      'line 0: 1',
      'line 0: 2',
      'line 0: 2',
      'line 0: 1',
      'line 0: 0',
      'line 1: 0',
      'line 1: 1',
      'line 1: 1',
      'line 1: 0',
      'line 0: 0',
      'line 0: 1',
    ])
  })

  test('shows every letter that is due when a slow phone comes late', function catchesUp() {
    const plan = { letterCounts: [8, 6], isLooping: false }
    const step = { lineIndex: 0, letterCount: 2, isErasing: false }

    function countLettersAfter(passedMilliseconds: number) {
      const nextStep = typeFor({
        step,
        plan,
        lettersPerSecond: 10,
        passedMilliseconds,
      })

      return nextStep.letterCount
    }

    expect(countLettersAfter(100)).toBe(3)
    expect(countLettersAfter(350)).toBe(5)
  })

  test('stops at the last letter however late the phone comes', function stopsLate() {
    const plan = { letterCounts: [2, 1], isLooping: false }

    expect(
      typeFor({
        step: firstStep,
        plan,
        lettersPerSecond: 10,
        passedMilliseconds: 60_000,
      }),
    ).toEqual({ lineIndex: 1, letterCount: 1, isErasing: false })
  })

  test('has nothing to type without lines', function hasNothing() {
    expect(isLastStep(firstStep, { letterCounts: [], isLooping: true })).toBe(
      true,
    )
  })

  test('keeps the lines above when it types below', function keepsLines() {
    const step = { lineIndex: 1, letterCount: 3, isErasing: false }
    const plan = { letterCounts: [8, 6, 4], isLooping: false }

    const shownLetters = [0, 1, 2].map(function countLetters(lineIndex) {
      return countShownLetters({
        step,
        plan,
        lineIndex,
        isMotionReduced: false,
      })
    })

    expect(shownLetters).toEqual([8, 3, 0])
  })

  test('shows every line at once with reduce motion', function showsAll() {
    const plan = { letterCounts: [8, 6], isLooping: false }

    const shownLetters = [0, 1].map(function countLetters(lineIndex) {
      return countShownLetters({
        step: firstStep,
        plan,
        lineIndex,
        isMotionReduced: true,
      })
    })

    expect(shownLetters).toEqual([8, 6])
  })

  test('shows one whole line with reduce motion in a loop', function showsOne() {
    const plan = { letterCounts: [8, 6], isLooping: true }

    const shownLetters = [0, 1].map(function countLetters(lineIndex) {
      return countShownLetters({
        step: firstStep,
        plan,
        lineIndex,
        isMotionReduced: true,
      })
    })

    expect(shownLetters).toEqual([8, 0])
  })
})
