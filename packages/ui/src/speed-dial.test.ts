import { describe, expect, test } from 'vitest'

import { pickSpeedDialTap } from './speed-dial'

function opensFromTheRoundButton() {
  const afterTap = pickSpeedDialTap('round', false)

  expect(afterTap.isOpen).toBe(true)
  expect(afterTap.runsButton).toBe(false)
}

function closesFromTheRoundButton() {
  const afterTap = pickSpeedDialTap('round', true)

  expect(afterTap.isOpen).toBe(false)
  expect(afterTap.runsButton).toBe(false)
}

function runsAndClosesFromAButton() {
  const afterTap = pickSpeedDialTap('labeled', true)

  expect(afterTap.isOpen).toBe(false)
  expect(afterTap.runsButton).toBe(true)
}

function runsFromAButtonWhileShut() {
  const afterTap = pickSpeedDialTap('labeled', false)

  expect(afterTap.isOpen).toBe(false)
  expect(afterTap.runsButton).toBe(true)
}

function closesFromTheScrim() {
  const afterTap = pickSpeedDialTap('scrim', true)

  expect(afterTap.isOpen).toBe(false)
  expect(afterTap.runsButton).toBe(false)
}

function describePickSpeedDialTap() {
  test(
    'opens from the round button and does not run a button',
    opensFromTheRoundButton,
  )
  test(
    'closes from the round button and does not run a button',
    closesFromTheRoundButton,
  )
  test('runs a labeled button and closes', runsAndClosesFromAButton)
  test(
    'runs a labeled button and stays shut when it was already shut',
    runsFromAButtonWhileShut,
  )
  test(
    'closes from the scrim and does not run a button',
    closesFromTheScrim,
  )
}

describe('pickSpeedDialTap', describePickSpeedDialTap)
