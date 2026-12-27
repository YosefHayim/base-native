import { describe, expect, test } from 'vitest'

import { pickMoment } from './button'

const quietButton = {
  isDisabled: false,
  isIconOnly: false,
  status: 'idle',
  isAsking: false,
} as const

function staysDisabledWhateverElseHappens() {
  const failedAndDisabled = {
    ...quietButton,
    isDisabled: true,
    status: 'failed',
  } as const

  expect(pickMoment(failedAndDisabled)).toBe('disabled')
}

function onlyPalesAnIcon() {
  const disabledIcon = { ...quietButton, isDisabled: true, isIconOnly: true }

  expect(pickMoment(disabledIcon)).toBe('rest')
}

function answersBeforeItWorks() {
  expect(pickMoment({ ...quietButton, isAsking: true })).toBe('asking')
  expect(
    pickMoment({ ...quietButton, isAsking: true, status: 'loading' }),
  ).toBe('working')
}

function asksOverAFailure() {
  expect(pickMoment({ ...quietButton, isAsking: true, status: 'failed' })).toBe(
    'asking',
  )
}

describe('what a button shows', function describeMoments() {
  test('disabled wins from every status', staysDisabledWhateverElseHappens)
  test('an icon alone only gets paler', onlyPalesAnIcon)
  test('work that began takes the question away', answersBeforeItWorks)
  test('a failed button asks before the next try', asksOverAFailure)
})
