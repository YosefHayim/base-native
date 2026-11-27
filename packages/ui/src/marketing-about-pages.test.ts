import { describe, expect, test } from 'vitest'

import {
  MARKETING_ABOUT_LAYOUTS,
  pickAboutTone,
  readAboutPairs,
  readAboutSectionKinds,
} from './marketing-about-pages'

function givesEveryLayoutAtLeastTwoSections() {
  for (const layout of MARKETING_ABOUT_LAYOUTS) {
    const kinds = readAboutSectionKinds(layout)

    expect(kinds.length).toBeGreaterThanOrEqual(2)
  }
}

function putsMilestonesOnTheTimelinePage() {
  expect(readAboutSectionKinds('timeline')).toContain('timeline')
}

function putsRolesOnTheCareersPage() {
  expect(readAboutSectionKinds('careers')).toContain('roles')
}

function putsContactRowsOnTheContactPage() {
  expect(readAboutSectionKinds('contact')).toContain('links')
}

function usesTheBrandToneForTheStatementPages() {
  expect(pickAboutTone('mission')).toBe('brand')
  expect(pickAboutTone('impact')).toBe('brand')
}

function stopsPairingWhenTheNotesRunOut() {
  const pairs = readAboutPairs(['first', 'second', 'third'], ['one', 'two'])

  expect(pairs).toEqual([
    { caption: 'first', note: 'one' },
    { caption: 'second', note: 'two' },
  ])
}

function describeMarketingAboutPages() {
  test(
    'every listed page has at least two body sections',
    givesEveryLayoutAtLeastTwoSections,
  )
  test('the timeline page shows milestones', putsMilestonesOnTheTimelinePage)
  test('the careers page shows open roles', putsRolesOnTheCareersPage)
  test('the contact page shows contact rows', putsContactRowsOnTheContactPage)
  test(
    'mission and impact use the dark statement tone',
    usesTheBrandToneForTheStatementPages,
  )
  test(
    'pairing stops at the shorter note list',
    stopsPairingWhenTheNotesRunOut,
  )
}

describe('marketing-about-pages', describeMarketingAboutPages)
