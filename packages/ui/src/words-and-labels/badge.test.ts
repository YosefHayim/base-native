import { expect, test } from 'vitest'
import { design } from '../design/design/design'
import { pickBadgeColors } from './badge'

test('a link badge is underlined, so it is known without its color', function underlinesTheLink() {
  const colors = pickBadgeColors('link', design)

  expect(colors.textDecorationLine).toBe('underline')
})
