import { expect, test } from 'vitest'

import { createDesign } from '../design/design'
import { pickSocialSizes } from './social-button-sizes'

const { light: design } = createDesign({})

test.each([
  { height: 36, title: 15.48 },
  { height: 40, title: 17.2 },
  { height: 50, title: 21.5 },
])(
  'the title of Apple is 43% of a button that is $height high',
  function followsApple({ height, title }) {
    const sizes = pickSocialSizes({ platform: 'apple', height, design })

    expect(sizes.title).toBeCloseTo(title)
  },
)

test('a button of Apple with words is at least 140 wide', function followsApple() {
  const sizes = pickSocialSizes({ platform: 'apple', height: 40, design })

  expect(sizes.smallestWidth).toBe(140)
})

test('the title of Google is 14 in a button of 40, as Google asks', function followsGoogle() {
  const sizes = pickSocialSizes({ platform: 'google', height: 40, design })

  expect(sizes.title).toBe(14)
})
