import { describe, expect, test } from 'vitest'

import { pickBadgeColors } from './badge'
import { theme } from './theme'

function paintsTheDefaultBadge() {
  const variant = 'primary'

  const colors = pickBadgeColors(variant, theme)

  expect(colors).toEqual({
    backgroundColor: theme.primary,
    borderColor: theme.transparent,
    color: theme.primaryForeground,
    textDecorationLine: 'none',
  })
}

function paintsTheSecondaryBadge() {
  const variant = 'secondary'

  const colors = pickBadgeColors(variant, theme)

  expect(colors).toEqual({
    backgroundColor: theme.secondary,
    borderColor: theme.transparent,
    color: theme.secondaryForeground,
    textDecorationLine: 'none',
  })
}

function paintsTheDestructiveBadge() {
  const variant = 'destructive'

  const colors = pickBadgeColors(variant, theme)

  expect(colors).toEqual({
    backgroundColor: theme.destructive,
    borderColor: theme.transparent,
    color: theme.destructiveForeground,
    textDecorationLine: 'none',
  })
}

function paintsTheOutlineBadge() {
  const variant = 'outline'

  const colors = pickBadgeColors(variant, theme)

  expect(colors).toEqual({
    backgroundColor: theme.transparent,
    borderColor: theme.border,
    color: theme.foreground,
    textDecorationLine: 'none',
  })
}

function paintsTheGhostBadge() {
  const variant = 'ghost'

  const colors = pickBadgeColors(variant, theme)

  expect(colors).toEqual({
    backgroundColor: theme.transparent,
    borderColor: theme.transparent,
    color: theme.foreground,
    textDecorationLine: 'none',
  })
}

function paintsTheLinkBadge() {
  const variant = 'link'

  const colors = pickBadgeColors(variant, theme)

  expect(colors).toEqual({
    backgroundColor: theme.transparent,
    borderColor: theme.transparent,
    color: theme.primaryInk,
    textDecorationLine: 'underline',
  })
}

function describePickBadgeColors() {
  test('paints the default badge with the primary fill', paintsTheDefaultBadge)
  test(
    'paints the secondary badge with the secondary fill',
    paintsTheSecondaryBadge,
  )
  test(
    'paints the destructive badge with the destructive fill',
    paintsTheDestructiveBadge,
  )
  test(
    'paints the outline badge with a border and no fill',
    paintsTheOutlineBadge,
  )
  test(
    'paints the ghost badge with transparent fill and foreground text',
    paintsTheGhostBadge,
  )
  test(
    'paints the link badge with primary text and an underline',
    paintsTheLinkBadge,
  )
}

describe('pickBadgeColors', describePickBadgeColors)
