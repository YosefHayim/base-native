import { expect, test } from 'vitest'

import { addReactionOfOther, pickSentKind } from './answer-rules'
import type { SentFile } from './file-rules'

function send(kind: SentFile['kind']): SentFile {
  return {
    id: kind,
    kind,
    name: kind,
    ending: '',
    byteCount: 1,
    address: '',
  }
}

test('the answer fits what was sent', () => {
  expect(pickSentKind([])).toBe('words')
  expect(pickSentKind([send('voice')])).toBe('voice')
  expect(pickSentKind([send('photo'), send('photo')])).toBe('photo')
  expect(pickSentKind([send('video')])).toBe('photo')
  expect(pickSentKind([send('pdf')])).toBe('file')
})

test('a reaction of somebody else stands beside yours', () => {
  const yours = [{ emoji: '👍', count: 1, mine: true }]

  expect(addReactionOfOther(yours, '❤️')).toEqual([
    { emoji: '👍', count: 1, mine: true },
    { emoji: '❤️', count: 1 },
  ])
})

test('the same reaction of somebody else is counted with yours', () => {
  const yours = [{ emoji: '❤️', count: 1, mine: true }]

  expect(addReactionOfOther(yours, '❤️')).toEqual([
    { emoji: '❤️', count: 2, mine: true },
  ])
})
