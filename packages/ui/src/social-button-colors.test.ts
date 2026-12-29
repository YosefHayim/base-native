import { describe, expect, test } from 'vitest'

import { createDesign } from './design'
import { pickSocialColors } from './social-button-colors'

const { light, dark } = createDesign({})
const BLACK_AND_WHITE = [
  light.background,
  light.foreground,
  dark.background,
  dark.foreground,
]

const looks = (['brand', 'color', 'gray'] as const).flatMap(
  function drawInBothModes(variant) {
    return [
      { variant, mode: 'light', design: light },
      { variant, mode: 'dark', design: dark },
    ]
  },
)

test.each(['google', 'microsoft'] as const)(
  'the button of %s is white, also in a design with other colors',
  function staysWhite(platform) {
    const colorful = createDesign({ light: { background: '#fde047' } }).light
    const look = { platform, variant: 'brand', design: colorful } as const
    const { plate } = pickSocialColors(look)

    expect(plate).toBe('#ffffff')
  },
)

describe.each(looks)(
  'the $variant look in $mode',
  function describeLook({ variant, design }) {
    test.each(['google', 'microsoft'] as const)(
      'the logo of %s keeps its own colors',
      function keepsItsColors(platform) {
        const { logo } = pickSocialColors({ platform, variant, design })

        expect(logo).toBeNull()
      },
    )

    test('the logo and the words of Apple are both black or both white', function followsApple() {
      const colors = pickSocialColors({ platform: 'apple', variant, design })
      const logo = colors.logo ?? design.foreground

      expect(BLACK_AND_WHITE).toContain(logo)
      expect(logo).toBe(colors.ink)
    })
  },
)
