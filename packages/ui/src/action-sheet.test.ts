import { describe, expect, test } from 'vitest'

import { pickActionSheetPress } from './action-sheet'

function closesWithoutRunningOnCancel() {
  const press = 'cancel' as const

  const decision = pickActionSheetPress(press)

  expect(decision.closesPanel).toBe(true)
  expect(decision.runsChoice).toBe(false)
}

function runsThenClosesOnEnabled() {
  const press = 'enabled' as const

  const decision = pickActionSheetPress(press)

  expect(decision.closesPanel).toBe(true)
  expect(decision.runsChoice).toBe(true)
}

function staysQuietOnDisabled() {
  const press = 'disabled' as const

  const decision = pickActionSheetPress(press)

  expect(decision.closesPanel).toBe(false)
  expect(decision.runsChoice).toBe(false)
}

function describePickActionSheetPress() {
  test(
    'closes the panel and does not run a choice when cancel is pressed',
    closesWithoutRunningOnCancel,
  )
  test(
    'runs the choice and then closes the panel when it is enabled',
    runsThenClosesOnEnabled,
  )
  test(
    'does nothing when a disabled choice is pressed',
    staysQuietOnDisabled,
  )
}

describe('pickActionSheetPress', describePickActionSheetPress)
