import { expect, test } from 'vitest'

import { createDesign, defaultDesign } from './design/design'

test('a web component without the app design has the usual colors', function hasUsualColors() {
  const shownColor = defaultDesign.page.primary
  const usualColor = defaultDesign.light.primary

  // The page has no style sheet here, so the browser takes the second value.
  expect(shownColor).toBe(`var(--tm-primary, ${usualColor})`)
})

test('a web page with its own design still lets the style sheet choose', function namesOwnColors() {
  const ownDesign = createDesign({ brand: '#2f6b4f' })

  expect(ownDesign.page.primary.startsWith('var(--tm-primary,')).toBe(true)
})
