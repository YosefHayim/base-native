import { describe, expect, test } from 'vitest'

import {
  type MarketingTeamPage,
  pickVisibleMembers,
  planTeamPage,
  type TeamMember,
} from './marketing-team-pages'

const teamPages: readonly MarketingTeamPage[] = [
  'simpleGrid',
  'directoryRows',
  'profileCards',
  'glassCards',
  'imageCollage',
  'splitStory',
  'spotlight',
  'hiringBoard',
  'compactStrip',
  'brandShowcase',
]

const exampleMembers: readonly TeamMember[] = [
  {
    id: 'one',
    name: 'One',
    role: 'Lead',
    initials: 'ON',
    location: 'North',
    bio: 'First person',
    focus: 'Plan',
  },
  {
    id: 'two',
    name: 'Two',
    role: 'Design',
    initials: 'TW',
    location: 'South',
    bio: 'Second person',
    focus: 'Design',
  },
  {
    id: 'three',
    name: 'Three',
    role: 'Build',
    initials: 'TH',
    location: 'East',
    bio: 'Third person',
    focus: 'Build',
  },
  {
    id: 'four',
    name: 'Four',
    role: 'Write',
    initials: 'FO',
    location: 'West',
    bio: 'Fourth person',
    focus: 'Words',
  },
  {
    id: 'five',
    name: 'Five',
    role: 'Study',
    initials: 'FI',
    location: 'North',
    bio: 'Fifth person',
    focus: 'Study',
  },
  {
    id: 'six',
    name: 'Six',
    role: 'Help',
    initials: 'SI',
    location: 'South',
    bio: 'Sixth person',
    focus: 'Help',
  },
]

function givesEveryPageItsOwnLayout() {
  const plans = teamPages.map(planTeamPage)
  const layouts = new Set(plans.map((plan) => plan.layout))

  expect(layouts.size).toBe(teamPages.length)
}

function marksTheBrandPages() {
  expect(planTeamPage('glassCards').branded).toBe(true)
  expect(planTeamPage('hiringBoard').branded).toBe(true)
  expect(planTeamPage('brandShowcase').branded).toBe(true)
  expect(planTeamPage('simpleGrid').branded).toBe(false)
}

function showsRolesWhereHiringLives() {
  expect(planTeamPage('directoryRows').showRoles).toBe(true)
  expect(planTeamPage('hiringBoard').showRoles).toBe(true)
  expect(planTeamPage('brandShowcase').showRoles).toBe(true)
  expect(planTeamPage('spotlight').showRoles).toBe(false)
}

function centersTheGridPages() {
  expect(planTeamPage('simpleGrid').align).toBe('center')
  expect(planTeamPage('imageCollage').align).toBe('center')
  expect(planTeamPage('directoryRows').align).toBe('left')
}

function limitsTheCompactStrip() {
  const shown = pickVisibleMembers(exampleMembers, 'compactStrip')

  expect(shown).toHaveLength(4)
  expect(shown[3]?.id).toBe('four')
}

function keepsOneMemberForSpotlight() {
  const shown = pickVisibleMembers(exampleMembers, 'spotlight')

  expect(shown).toHaveLength(1)
  expect(shown[0]?.id).toBe('one')
}

function showsEveryoneInTheDirectory() {
  const shown = pickVisibleMembers(exampleMembers, 'directoryRows')

  expect(shown).toEqual(exampleMembers)
}

describe('planTeamPage', function describePlanTeamPage() {
  test('gives every page its own layout', givesEveryPageItsOwnLayout)
  test('marks the brand pages', marksTheBrandPages)
  test('shows roles where hiring lives', showsRolesWhereHiringLives)
  test('centers the grid pages', centersTheGridPages)
})

describe('pickVisibleMembers', function describePickVisibleMembers() {
  test('limits the compact strip to four people', limitsTheCompactStrip)
  test('keeps one person for the spotlight', keepsOneMemberForSpotlight)
  test('shows everyone in the directory', showsEveryoneInTheDirectory)
})
