import { expect, test } from 'vitest'

import type { CatalogueEntry, ComponentGroup } from './component-groups'
import { pickSimilarComponents } from './similar-components'

const button: CatalogueEntry = { href: '/components/button', name: 'Button' }
const buttonGroup: CatalogueEntry = {
  href: '/components/button-group',
  name: 'Button group',
}
const floatingButton: CatalogueEntry = {
  href: '/components/floating-button',
  name: 'Floating button',
}
const speedDial: CatalogueEntry = {
  href: '/components/speed-dial',
  name: 'Speed dial',
}
const splitButton: CatalogueEntry = {
  href: '/components/split-button',
  name: 'Split button',
}
const confirmSlider: CatalogueEntry = {
  href: '/components/confirm-slider',
  name: 'Confirm slider',
}
const tooltip: CatalogueEntry = { href: '/components/tooltip', name: 'Tooltip' }
const hoverCard: CatalogueEntry = {
  href: '/components/hover-card',
  name: 'Hover card',
}
const hint: CatalogueEntry = { href: '/components/hint', name: 'Hint' }

const groups: ComponentGroup[] = [
  {
    id: 'actions',
    title: 'Actions',
    line: 'Everything a person presses',
    components: [
      button,
      buttonGroup,
      floatingButton,
      speedDial,
      splitButton,
      confirmSlider,
    ],
  },
]

test('a page shows the four components that follow it in its group', function showsTheNextFour() {
  expect(pickSimilarComponents('/components/button', groups)).toEqual([
    buttonGroup,
    floatingButton,
    speedDial,
    splitButton,
  ])
})

test('the last component of a group shows the first ones, and never itself', function startsAgain() {
  expect(pickSimilarComponents('/components/confirm-slider', groups)).toEqual([
    button,
    buttonGroup,
    floatingButton,
    speedDial,
  ])
})

test('the hover card is left out, because its sample opens over the stage', function leavesOutTheHoverCard() {
  const overlays: ComponentGroup = {
    id: 'overlays',
    title: 'Overlays',
    line: 'Everything that opens over the page',
    components: [tooltip, hoverCard, hint],
  }

  expect(pickSimilarComponents('/components/tooltip', [overlays])).toEqual([
    hint,
  ])
})

test('a page outside every group shows none', function showsNone() {
  expect(pickSimilarComponents('/design', groups)).toEqual([])
})
