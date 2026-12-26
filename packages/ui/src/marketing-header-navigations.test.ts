import { describe, expect, test, vi } from 'vitest'

import { pressButton } from '../press-button'
import {
  chunkGroups,
  type MarketingHeaderGroup,
  MarketingHeaderNavigation,
  pickColumnCount,
  pickShownGroups,
} from './marketing-header-navigations'

const productGroup: MarketingHeaderGroup = {
  heading: 'Workspace',
  links: [],
  name: 'Product',
}

const companyGroup: MarketingHeaderGroup = {
  heading: 'About',
  links: [],
  name: 'Company',
}

const secondProductGroup: MarketingHeaderGroup = {
  heading: 'More',
  links: [],
  name: 'Product',
}

const allGroups = [productGroup, companyGroup, secondProductGroup]

function readsTwoColumnsForTwoColumnMenus() {
  expect(pickColumnCount('twoColumn')).toBe(2)
  expect(pickColumnCount('twoColumnFooter')).toBe(2)
  expect(pickColumnCount('twoColumnSidebar')).toBe(2)
}

function readsThreeColumnsForThreeColumnMenus() {
  expect(pickColumnCount('threeColumn')).toBe(3)
  expect(pickColumnCount('threeColumnFooter')).toBe(3)
  expect(pickColumnCount('threeColumnSidebar')).toBe(3)
}

function readsFourColumnsForFourColumnMenus() {
  expect(pickColumnCount('fourColumn')).toBe(4)
  expect(pickColumnCount('fourColumnFooter')).toBe(4)
  expect(pickColumnCount('fourColumnSidebar')).toBe(4)
}

function describePickColumnCount() {
  test(
    'reads two columns for two-column menus',
    readsTwoColumnsForTwoColumnMenus,
  )
  test(
    'reads three columns for three-column menus',
    readsThreeColumnsForThreeColumnMenus,
  )
  test(
    'reads four columns for four-column menus',
    readsFourColumnsForFourColumnMenus,
  )
}

describe('pickColumnCount', describePickColumnCount)

function keepsEveryGroupForTheActiveLink() {
  expect(pickShownGroups(allGroups, 'Product')).toEqual([
    productGroup,
    secondProductGroup,
  ])
}

function fallsBackToAllGroupsWhenNoGroupMatches() {
  expect(pickShownGroups(allGroups, 'Pricing')).toEqual(allGroups)
}

function keepsTheGroupOrderForTheActiveLink() {
  const shown = pickShownGroups(allGroups, 'Product')

  expect(shown[0]).toBe(productGroup)
  expect(shown[1]).toBe(secondProductGroup)
}

function describePickShownGroups() {
  test(
    'keeps every group that belongs to the active link',
    keepsEveryGroupForTheActiveLink,
  )
  test(
    'falls back to every group when no group matches',
    fallsBackToAllGroupsWhenNoGroupMatches,
  )
  test('keeps the source order', keepsTheGroupOrderForTheActiveLink)
}

describe('pickShownGroups', describePickShownGroups)

function splitsGroupsIntoRowsOfTwo() {
  expect(chunkGroups(allGroups, 2)).toEqual([
    [productGroup, companyGroup],
    [secondProductGroup],
  ])
}

function keepsAShortMenuOnOneRow() {
  expect(chunkGroups(allGroups, 4)).toEqual([allGroups])
}

function returnsNoRowsForAnEmptyMenu() {
  expect(chunkGroups([], 3)).toEqual([])
}

function treatsZeroColumnsAsOne() {
  expect(chunkGroups(allGroups, 0)).toEqual([
    [productGroup],
    [companyGroup],
    [secondProductGroup],
  ])
}

function describeChunkGroups() {
  test('splits groups into rows of two', splitsGroupsIntoRowsOfTwo)
  test('keeps a short menu on one row', keepsAShortMenuOnOneRow)
  test('returns no rows for an empty menu', returnsNoRowsForAnEmptyMenu)
  test('treats zero columns as one', treatsZeroColumnsAsOne)
}

// Tests have no renderer, so the menu keeps the state it starts with.
function readStartingState(start: () => string) {
  return [start(), vi.fn()]
}

// The icons in the menu ask which way people read.
function readLeftToRight() {
  return 'ltr'
}

async function freezeState(readReact: () => Promise<object>) {
  const react = await readReact()

  return { ...react, useContext: readLeftToRight, useState: readStartingState }
}

vi.mock('react', freezeState)

function tellsTheAppWhichCardWasPressed() {
  const onPrimaryPress = vi.fn()
  const menu = MarketingHeaderNavigation({
    brand: 'Northstar',
    cards: [
      { actionLabel: 'Open plans', body: 'Plan.', mark: 'P', title: 'Plans' },
    ],
    layout: 'featureCards',
    links: ['Product'],
    onPrimaryPress,
    primaryAction: 'Start',
    secondaryAction: 'Sign in',
  })

  pressButton(menu, 'Open plans')

  expect(onPrimaryPress).toHaveBeenCalledWith('Plans')
}

test('tells the app which card was pressed', tellsTheAppWhichCardWasPressed)

describe('chunkGroups', describeChunkGroups)
