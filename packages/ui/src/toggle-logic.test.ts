import { describe, expect, test } from 'vitest'

import { pickTogglePressed } from './toggle-logic'

function usesTheFallbackWhenPressedIsNull() {
  const pressed = null
  const fallbackPressed = true

  const shownPressed = pickTogglePressed(pressed, fallbackPressed)

  expect(shownPressed).toBe(true)
}

function keepsPressedWhenTheToggleIsOn() {
  const pressed = true
  const fallbackPressed = false

  const shownPressed = pickTogglePressed(pressed, fallbackPressed)

  expect(shownPressed).toBe(true)
}

function keepsPressedWhenTheToggleIsOff() {
  const pressed = false
  const fallbackPressed = true

  const shownPressed = pickTogglePressed(pressed, fallbackPressed)

  expect(shownPressed).toBe(false)
}

function describePickTogglePressed() {
  test(
    'uses the fallback when pressed is null',
    usesTheFallbackWhenPressedIsNull,
  )
  test('keeps pressed when the toggle is on', keepsPressedWhenTheToggleIsOn)
  test('keeps pressed when the toggle is off', keepsPressedWhenTheToggleIsOff)
}

describe('pickTogglePressed', describePickTogglePressed)
