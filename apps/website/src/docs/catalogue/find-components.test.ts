import { describe, expect, test } from 'vitest'

import type { DocsGroup } from '@/docs/shell/docs-groups'
import { findComponents } from './find-components'

const groups: DocsGroup[] = [
  {
    id: 'actions',
    title: 'Actions',
    links: [
      { href: '/components/floating-button', label: 'Floating button' },
      { href: '/components/button', label: 'Button' },
    ],
  },
  {
    id: 'forms',
    title: 'Forms',
    links: [
      { href: '/components/switch', label: 'Switch' },
      { href: '/components/tape-measure', label: 'Tape measure' },
    ],
  },
]

function listNames(typedText: string) {
  return findComponents(groups, typedText).map(function readName(component) {
    return component.link.label
  })
}

function putsNamesThatStartWithTheWordsFirst() {
  expect(listNames('button')).toEqual(['Button', 'Floating button'])
}

function ignoresCapitalsAndOuterSpaces() {
  expect(listNames('  SWITCH ')).toEqual(['Switch'])
}

function findsControlsByTheirGroup() {
  expect(listNames('forms')).toEqual(['Switch', 'Tape measure'])
}

function findsControlsByTheNamePeopleType() {
  expect(listNames('ruler')).toEqual(['Tape measure'])
}

function listsEverythingBeforeTyping() {
  expect(listNames('')).toHaveLength(4)
}

function findsNothingForAnUnknownName() {
  expect(listNames('spaceship')).toEqual([])
}

describe('findComponents', function describeFindComponents() {
  test(
    'puts names that start with the words first',
    putsNamesThatStartWithTheWordsFirst,
  )
  test('ignores capitals and outer spaces', ignoresCapitalsAndOuterSpaces)
  test('finds controls by their group', findsControlsByTheirGroup)
  test(
    'finds controls by another name that people type',
    findsControlsByTheNamePeopleType,
  )
  test('lists everything before typing', listsEverythingBeforeTyping)
  test('finds nothing for an unknown name', findsNothingForAnUnknownName)
})
