import { expect, test } from 'vitest'

import { pickBadgeColors } from './badge'
import { design } from './design'

test('a link badge is underlined, so it is known without its color', function underlinesTheLink() {
  const colors = pickBadgeColors('link', design)

  expect(colors.textDecorationLine).toBe('underline')
})
