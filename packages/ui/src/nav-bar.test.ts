import { describe, expect, test } from 'vitest'

import { pickNavBarLayout } from './nav-bar'

function keepsTheTitleFullWhenBothEndsAreMissing() {
  const layout = pickNavBarLayout(null, null)

  expect(layout).toEqual({
    hasBack: false,
    hasTrailing: false,
    titlePlace: 'full',
  })
}

function insetsTheTitleWhenOnlyBackIsPresent() {
  const layout = pickNavBarLayout('Back', null)

  expect(layout).toEqual({
    hasBack: true,
    hasTrailing: false,
    titlePlace: 'inset',
  })
}

function insetsTheTitleWhenOnlyTheTrailingControlIsPresent() {
  const layout = pickNavBarLayout(null, 'Edit')

  expect(layout).toEqual({
    hasBack: false,
    hasTrailing: true,
    titlePlace: 'inset',
  })
}

function insetsTheTitleWhenBothEndsArePresent() {
  const layout = pickNavBarLayout('Back', 'Edit')

  expect(layout).toEqual({
    hasBack: true,
    hasTrailing: true,
    titlePlace: 'inset',
  })
}

function describePickNavBarLayout() {
  test(
    'keeps the title full width when both ends are missing',
    keepsTheTitleFullWhenBothEndsAreMissing,
  )
  test(
    'insets the title when only back is present',
    insetsTheTitleWhenOnlyBackIsPresent,
  )
  test(
    'insets the title when only the trailing control is present',
    insetsTheTitleWhenOnlyTheTrailingControlIsPresent,
  )
  test(
    'insets the title when both ends are present',
    insetsTheTitleWhenBothEndsArePresent,
  )
}

describe('pickNavBarLayout', describePickNavBarLayout)
