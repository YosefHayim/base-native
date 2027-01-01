import type { IconGroup } from 'touchmade/icon'
import { describe, expect, test } from 'vitest'

import { findIcons } from './find-icons'

const groups: readonly IconGroup[] = [
  { name: 'state', iconNames: ['bell', 'bell-off', 'star'] },
  { name: 'actions', iconNames: ['log-in', 'log-out'] },
]

function findsEveryIconWithTheWordInItsName() {
  expect(findIcons(groups, 'bell')).toEqual([
    { name: 'state', iconNames: ['bell', 'bell-off'] },
  ])
}

function ignoresCapitalsAndOuterSpaces() {
  expect(findIcons(groups, '  STAR ')).toEqual([
    { name: 'state', iconNames: ['star'] },
  ])
}

function findsANameTypedWithASpace() {
  expect(findIcons(groups, 'log out')).toEqual([
    { name: 'actions', iconNames: ['log-out'] },
  ])
}

function findsTheCookieByWhatItIsUsedFor() {
  const groupsWithCookie: readonly IconGroup[] = [
    ...groups,
    { name: 'world', iconNames: ['cookie', 'sun'] },
  ]

  for (const word of ['cookie', 'consent', 'privacy', 'tracking']) {
    expect(findIcons(groupsWithCookie, word), word).toEqual([
      { name: 'world', iconNames: ['cookie'] },
    ])
  }
}

function findsNothingForAnUnknownWord() {
  expect(findIcons(groups, 'unicorn')).toEqual([])
}

function showsEveryIconBeforeTyping() {
  expect(findIcons(groups, '')).toEqual(groups)
}

function describeFindIcons() {
  test(
    'finds every icon with the word in its name',
    findsEveryIconWithTheWordInItsName,
  )
  test('ignores capitals and outer spaces', ignoresCapitalsAndOuterSpaces)
  test('finds a name typed with a space', findsANameTypedWithASpace)
  test(
    'finds the cookie by what it is used for',
    findsTheCookieByWhatItIsUsedFor,
  )
  test('finds nothing for an unknown word', findsNothingForAnUnknownWord)
  test('shows every icon before typing', showsEveryIconBeforeTyping)
}

describe('findIcons', describeFindIcons)
