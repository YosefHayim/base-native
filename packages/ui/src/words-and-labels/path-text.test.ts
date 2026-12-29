import { expect, test } from 'vitest'

import { writeLine } from './path-text'

test('a line is written as steps, so it needs few letters', function writesSteps() {
  const line = writeLine([
    { x: 1200, y: 900 },
    { x: 1210.4, y: 897.2 },
    { x: 1210.3, y: 897.4 },
    { x: 1205, y: 905 },
  ])

  expect(line).toBe('M1200 900l10 -3 -5 8 ')
})

test('small parts of a unit never add up to a wrong place', function staysExact() {
  const points = Array.from({ length: 1001 }, function toPoint(_, index) {
    return { x: index * 0.4, y: 0 }
  })

  const steps = writeLine(points).split('l')[1] ?? ''
  const wayAcross = steps
    .trim()
    .split(' ')
    .filter(function isAcross(_, index) {
      return index % 2 == 0
    })
    .reduce(function addStep(sum, step) {
      return sum + Number(step)
    }, 0)

  expect(wayAcross).toBe(400)
})

test('a line without a step is not drawn', function skipsADot() {
  expect(writeLine([])).toBe('')
  expect(writeLine([{ x: 5, y: 5 }])).toBe('')
  expect(
    writeLine([
      { x: 5, y: 5 },
      { x: 5.1, y: 5.2 },
    ]),
  ).toBe('')
})
