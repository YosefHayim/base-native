import { describe, expect, test } from 'vitest'

import { pickAlertColors } from './alert'
import { theme } from './theme'

function returnsDefaultColors() {
  const alertColors = pickAlertColors('default', theme)

  expect(alertColors).toEqual({
    backgroundColor: theme.card,
    borderColor: theme.border,
    titleColor: theme.foreground,
    descriptionColor: theme.mutedForeground,
  })
}

function returnsDestructiveColors() {
  const alertColors = pickAlertColors('destructive', theme)

  expect(alertColors).toEqual({
    backgroundColor: theme.card,
    borderColor: theme.border,
    titleColor: theme.destructive,
    descriptionColor: theme.destructive,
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
