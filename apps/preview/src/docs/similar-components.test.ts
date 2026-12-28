import { expect, test } from 'vitest'

import type { ComponentGroup } from './component-groups'
import { pickSimilarComponents } from './similar-components'

const groups: ComponentGroup[] = [
  {
    id: 'actions',
    title: 'Actions',
    line: 'Everything a person presses',
    hrefs: [
      '/components/button',
      '/components/button-group',
      '/components/floating-button',
      '/components/speed-dial',
      '/components/split-button',
      '/components/confirm-slider',
    ],
  },
]

test('a page shows the four components that follow it in its group', function showsTheNextFour() {
  expect(pickSimilarComponents('/components/button', groups)).toEqual([
    '/components/button-group',
    '/components/floating-button',
    '/components/speed-dial',
    '/components/split-button',
  ])
})

test('the last component of a group shows the first ones, and never itself', function startsAgain() {
  expect(pickSimilarComponents('/components/confirm-slider', groups)).toEqual([
    '/components/button',
    '/components/button-group',
    '/components/floating-button',
    '/components/speed-dial',
  ])
})

test('the hover card is left out, because its sample opens over the stage', function leavesOutTheHoverCard() {
  const overlays: ComponentGroup = {
    id: 'overlays',
    title: 'Overlays',
    line: 'Everything that opens over the page',
    hrefs: [
      '/components/tooltip',
      '/components/hover-card',
      '/components/hint',
    ],
  }

  expect(pickSimilarComponents('/components/tooltip', [overlays])).toEqual([
    '/components/hint',
  ])
})

test('a page outside every group shows none', function showsNone() {
  expect(pickSimilarComponents('/design', groups)).toEqual([])
})
