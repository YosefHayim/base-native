import type { Href } from 'expo-router'
import { expect, test } from 'vitest'

import { isPageOf } from './page-preparation'

const pages: [Href, string][] = [
  ['/', 'index'],
  ['/design', 'design'],
  ['/components', 'components/index'],
  ['/components/button', 'components/button'],
]

test.each(pages)('a link to %s loads that page early', (href, route) => {
  expect(isPageOf({ route }, href)).toBe(true)
})

test('a link loads no page whose address only begins alike', () => {
  expect(isPageOf({ route: 'components/button-group' }, '/components')).toBe(
    false,
  )
  expect(
    isPageOf({ route: 'components/button-group' }, '/components/button'),
  ).toBe(false)
})
