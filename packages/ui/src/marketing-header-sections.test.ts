import { describe, expect, test } from 'vitest'

import {
  type MarketingHeaderAction,
  type MarketingHeaderEmail,
  type MarketingHeaderLink,
  type MarketingHeaderSearch,
  type MarketingHeaderTab,
  readAlignmentJustify,
  readCurrentLinkId,
  readHeaderContent,
  readInitialTab,
} from './marketing-header-sections'

const sampleActions: readonly MarketingHeaderAction[] = [
  { id: 'signIn', label: 'Label' },
]
const sampleTabs: readonly MarketingHeaderTab[] = [
  { id: 'overview', label: 'Label' },
]
const sampleSearch: MarketingHeaderSearch = {
  label: 'Label',
  placeholder: 'Label',
}
const sampleEmail: MarketingHeaderEmail = {
  actionLabel: 'Label',
  confirmation: 'Label',
  label: 'Label',
  placeholder: 'Label',
}
const sampleLinks: readonly MarketingHeaderLink[] = [
  { id: 'product', label: 'Label' },
  { id: 'pricing', label: 'Label' },
]

function centersContentsForCenterAlignment() {
  expect(readAlignmentJustify('center')).toBe('center')
}

function startsContentsAtTheLeftForLeftAlignment() {
  expect(readAlignmentJustify('start')).toBe('flex-start')
}

function spacesContentsForSpaceBetweenAlignment() {
  expect(readAlignmentJustify('spaceBetween')).toBe('space-between')
}

function describeReadAlignmentJustify() {
  test(
    'centers contents for center alignment',
    centersContentsForCenterAlignment,
  )
  test(
    'starts contents at the left for left alignment',
    startsContentsAtTheLeftForLeftAlignment,
  )
  test(
    'spaces contents for space-between alignment',
    spacesContentsForSpaceBetweenAlignment,
  )
}

describe('readAlignmentJustify', describeReadAlignmentJustify)

function dropsSuppliedContentForTheNoneVariant() {
  const content = readHeaderContent(
    'none',
    sampleActions,
    sampleTabs,
    sampleSearch,
    sampleEmail,
  )

  expect(content).toEqual({
    actions: [],
    email: null,
    search: null,
    tabs: [],
  })
}

function keepsActionsForTheButtonsVariant() {
  const content = readHeaderContent('buttons', sampleActions, [], null, null)

  expect(content.actions).toEqual(sampleActions)
  expect(content.tabs).toEqual([])
}

function rejectsTheButtonsVariantWithoutActions() {
  function readWithoutActions() {
    readHeaderContent('buttons', [], [], null, null)
  }

  expect(readWithoutActions).toThrow(/button/i)
}

function keepsTabsForTheTabsVariant() {
  const content = readHeaderContent('tabs', [], sampleTabs, null, null)

  expect(content.tabs).toEqual(sampleTabs)
  expect(content.actions).toEqual([])
}

function rejectsTheTabsVariantWithoutTabs() {
  function readWithoutTabs() {
    readHeaderContent('tabs', [], [], null, null)
  }

  expect(readWithoutTabs).toThrow(/tab/i)
}

function keepsSearchForTheSearchVariant() {
  const content = readHeaderContent('search', [], [], sampleSearch, null)

  expect(content.search).toEqual(sampleSearch)
  expect(content.email).toBeNull()
}

function rejectsTheSearchVariantWithoutSearch() {
  function readWithoutSearch() {
    readHeaderContent('search', [], [], null, null)
  }

  expect(readWithoutSearch).toThrow(/search/i)
}

function keepsEmailForTheEmailVariant() {
  const content = readHeaderContent('email', [], [], null, sampleEmail)

  expect(content.email).toEqual(sampleEmail)
  expect(content.search).toBeNull()
}

function rejectsTheEmailVariantWithoutEmail() {
  function readWithoutEmail() {
    readHeaderContent('email', [], [], null, null)
  }

  expect(readWithoutEmail).toThrow(/email/i)
}

function describeReadHeaderContent() {
  test(
    'drops supplied content for the none variant',
    dropsSuppliedContentForTheNoneVariant,
  )
  test(
    'keeps actions for the buttons variant',
    keepsActionsForTheButtonsVariant,
  )
  test(
    'rejects the buttons variant without actions',
    rejectsTheButtonsVariantWithoutActions,
  )
  test('keeps tabs for the tabs variant', keepsTabsForTheTabsVariant)
  test(
    'rejects the tabs variant without tabs',
    rejectsTheTabsVariantWithoutTabs,
  )
  test('keeps search for the search variant', keepsSearchForTheSearchVariant)
  test(
    'rejects the search variant without search',
    rejectsTheSearchVariantWithoutSearch,
  )
  test('keeps email for the email variant', keepsEmailForTheEmailVariant)
  test(
    'rejects the email variant without email',
    rejectsTheEmailVariantWithoutEmail,
  )
}

describe('readHeaderContent', describeReadHeaderContent)

function readsTheFirstTabId() {
  expect(readInitialTab(sampleTabs)).toBe('overview')
}

function rejectsAnEmptyTabList() {
  function readFromEmptyList() {
    readInitialTab([])
  }

  expect(readFromEmptyList).toThrow(/tab/i)
}

function describeReadInitialTab() {
  test('reads the first tab id', readsTheFirstTabId)
  test('rejects an empty tab list', rejectsAnEmptyTabList)
}

describe('readInitialTab', describeReadInitialTab)

function prefersThePassedCurrentLinkWhenItIsKnown() {
  expect(readCurrentLinkId(sampleLinks, 'pricing')).toBe('pricing')
}

function fallsBackToTheFirstLinkWhenThePassedIdIsUnknown() {
  expect(readCurrentLinkId(sampleLinks, 'missing')).toBe('product')
}

function usesTheFirstLinkWhenNoIdIsPassed() {
  expect(readCurrentLinkId(sampleLinks, null)).toBe('product')
}

function returnsNoCurrentLinkForAnEmptyLinkList() {
  expect(readCurrentLinkId([], null)).toBeNull()
}

function describeReadCurrentLinkId() {
  test(
    'prefers the passed current link when it is known',
    prefersThePassedCurrentLinkWhenItIsKnown,
  )
  test(
    'falls back to the first link when the passed id is unknown',
    fallsBackToTheFirstLinkWhenThePassedIdIsUnknown,
  )
  test(
    'uses the first link when no id is passed',
    usesTheFirstLinkWhenNoIdIsPassed,
  )
  test(
    'returns no current link for an empty link list',
    returnsNoCurrentLinkForAnEmptyLinkList,
  )
}

describe('readCurrentLinkId', describeReadCurrentLinkId)
