import { describe, expect, test } from 'vitest'

import { pickChevronTurn, pickNextAccordionValue } from './accordion'

function keepsOnlyThePressedSectionWhenSingleIsNotCollapsible() {
  const openKeys = ['shipping']

  const nextOpenKeys = pickNextAccordionValue(
    openKeys,
    'returns',
    'single',
    false,
  )

  expect(nextOpenKeys).toEqual(['returns'])
}

function clearsTheListWhenSingleIsCollapsibleAndOpen() {
  const openKeys = ['shipping']

  const nextOpenKeys = pickNextAccordionValue(
    openKeys,
    'shipping',
    'single',
    true,
  )

  expect(nextOpenKeys).toEqual([])
}

function opensThePressedSectionWhenSingleIsCollapsibleAndClosed() {
  const openKeys = ['shipping']

  const nextOpenKeys = pickNextAccordionValue(
    openKeys,
    'returns',
    'single',
    true,
  )

  expect(nextOpenKeys).toEqual(['returns'])
}

function dropsThePressedSectionWhenMultipleIsOpen() {
  const openKeys = ['shipping', 'returns']

  const nextOpenKeys = pickNextAccordionValue(
    openKeys,
    'shipping',
    'multiple',
    true,
  )

  expect(nextOpenKeys).toEqual(['returns'])
}

function addsThePressedSectionWhenMultipleIsClosed() {
  const openKeys = ['shipping']

  const nextOpenKeys = pickNextAccordionValue(
    openKeys,
    'returns',
    'multiple',
    false,
  )

  expect(nextOpenKeys).toEqual(['shipping', 'returns'])
}

function describePickNextAccordionValue() {
  test(
    'keeps only the pressed section when single is not collapsible',
    keepsOnlyThePressedSectionWhenSingleIsNotCollapsible,
  )
  test(
    'clears the list when single is collapsible and that section is open',
    clearsTheListWhenSingleIsCollapsibleAndOpen,
  )
  test(
    'opens the pressed section when single is collapsible and it is closed',
    opensThePressedSectionWhenSingleIsCollapsibleAndClosed,
  )
  test(
    'drops the pressed section when multiple and it is open',
    dropsThePressedSectionWhenMultipleIsOpen,
  )
  test(
    'adds the pressed section when multiple and it is closed',
    addsThePressedSectionWhenMultipleIsClosed,
  )
}

describe('pickNextAccordionValue', describePickNextAccordionValue)

function pointsDownWhenOpen() {
  expect(pickChevronTurn(true)).toBe(1)
}

function pointsRightWhenClosed() {
  expect(pickChevronTurn(false)).toBe(0)
}

describe('pickChevronTurn', function describePickChevronTurn() {
  test('points down when the section is open', pointsDownWhenOpen)
  test('points right when the section is closed', pointsRightWhenClosed)
})
