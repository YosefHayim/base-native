import { expect, test } from 'vitest'

import { joinHeardParts, readDictationProblem } from './dictation-rules'

test('heard parts become one sentence with one space between them', () => {
  const heard = joinHeardParts([
    { transcript: 'the blue bowls' },
    { transcript: ' are ready' },
    { transcript: '' },
  ])

  expect(heard).toBe('the blue bowls are ready')
})

test('silence and stopping on purpose are no problem', () => {
  expect(readDictationProblem('no-speech')).toBeNull()
  expect(readDictationProblem('aborted')).toBeNull()
})

test('a refused microphone and a missing connection say so', () => {
  expect(readDictationProblem('not-allowed')).toBe('refused')
  expect(readDictationProblem('network')).toBe('offline')
})
