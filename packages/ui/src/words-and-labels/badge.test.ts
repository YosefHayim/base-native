import { describe, expect, test } from 'vitest'
import { design } from '../design/design'
import { pickBadgeColors } from './badge'

function paintsTheDefaultBadge() {
  const variant = 'primary'

  const colors = pickBadgeColors(variant, design)

  expect(colors).toEqual({
    backgroundColor: design.primary,
    borderColor: design.transparent,
    color: design.primaryForeground,
    textDecorationLine: 'none',
  })
}

function paintsTheSecondaryBadge() {
  const variant = 'secondary'

  const colors = pickBadgeColors(variant, design)

  expect(colors).toEqual({
    backgroundColor: design.secondary,
    borderColor: design.transparent,
    color: design.secondaryForeground,
    textDecorationLine: 'none',
  })
}

function paintsTheDestructiveBadge() {
  const variant = 'destructive'

  const colors = pickBadgeColors(variant, design)

  expect(colors).toEqual({
    backgroundColor: design.destructive,
    borderColor: design.transparent,
    color: design.destructiveForeground,
    textDecorationLine: 'none',
  })
}

function paintsTheOutlineBadge() {
  const variant = 'outline'

  const colors = pickBadgeColors(variant, design)

  expect(colors).toEqual({
    backgroundColor: design.transparent,
    borderColor: design.border,
    color: design.foreground,
    textDecorationLine: 'none',
  })
}

function paintsTheGhostBadge() {
  const variant = 'ghost'

  const colors = pickBadgeColors(variant, design)

  expect(colors).toEqual({
    backgroundColor: design.transparent,
    borderColor: design.transparent,
    color: design.foreground,
    textDecorationLine: 'none',
  })
}

function paintsTheLinkBadge() {
  const variant = 'link'

  const colors = pickBadgeColors(variant, design)

  expect(colors).toEqual({
    backgroundColor: design.transparent,
    borderColor: design.transparent,
    color: design.primaryInk,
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
