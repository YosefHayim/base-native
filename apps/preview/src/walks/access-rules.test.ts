import { expect, test } from 'vitest'

import { readAccessProblem } from './access-rules'

function createError(name: string) {
  const error = new Error('It does not start')

  error.name = name

  return error
}

test.each([
  ['somebody said no', 'NotAllowedError', 'refused'],
  ['this computer has none', 'NotFoundError', 'missing'],
  ['another program uses it', 'NotReadableError', 'busy'],
  ['the page is not secure', 'TypeError', 'unsupported'],
])('%s', (_reason, name, problem) => {
  expect(readAccessProblem(createError(name))).toBe(problem)
})
