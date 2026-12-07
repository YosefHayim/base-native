import { describe, expect, test } from 'vitest'

import { type CatalogueEntry, pickLiveEntries } from './catalogue'

const buttonEntry: CatalogueEntry = {
  kind: 'live',
  name: 'Button',
  line: 'Open the control',
  href: '/components/button',
}

const laterEntry: CatalogueEntry = {
  kind: 'coming',
  name: 'Later',
  line: 'Not yet',
}

function keepsOnlyTheLiveCards() {
  const liveEntries = pickLiveEntries([buttonEntry, laterEntry])

  expect(liveEntries).toEqual([buttonEntry])
}

function returnsAnEmptyListWhenNoCardIsLive() {
  const liveEntries = pickLiveEntries([laterEntry])

  expect(liveEntries).toEqual([])
}

function describePickLiveEntries() {
  test('keeps only the live cards', keepsOnlyTheLiveCards)
  test(
    'returns an empty list when no card is live',
    returnsAnEmptyListWhenNoCardIsLive,
  )
}

describe('pickLiveEntries', describePickLiveEntries)
