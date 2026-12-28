import { describe, expect, test } from 'vitest'

import { pickAlertColors } from './alert'
import { design } from './design'

function returnsDefaultColors() {
  const alertColors = pickAlertColors('default', design)

  expect(alertColors).toEqual({
    backgroundColor: design.card,
    borderColor: design.border,
    titleColor: design.foreground,
    descriptionColor: design.mutedForeground,
  })
}

function returnsDestructiveColors() {
  const alertColors = pickAlertColors('destructive', design)

  expect(alertColors).toEqual({
    backgroundColor: design.card,
    borderColor: design.border,
    titleColor: design.destructiveInk,
    descriptionColor: design.destructiveInk,
  })
}

function describePickAlertColors() {
  test('returns the card colors for the default look', returnsDefaultColors)
  test(
    'returns the destructive text color for the destructive look',
    returnsDestructiveColors,
  )
}

describe('pickAlertColors', describePickAlertColors)
