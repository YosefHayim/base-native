import { describe, expect, test } from 'vitest'

import { createDesign } from '../design/design'
import { pickSocialColors } from './social-button-colors'

const { light, dark } = createDesign({})
const colorful = createDesign({
  light: { foreground: '#1d4ed8', background: '#fde047', secondary: '#f0abfc' },
  dark: { foreground: '#fde047', background: '#1e3a8a', secondary: '#701a75' },
})

const looks = (['brand', 'color', 'gray'] as const).flatMap(
  function drawInBothModes(variant) {
    return [
      { variant, mode: 'light', design: light },
      { variant, mode: 'dark', design: dark },
      { variant, mode: 'colorful light', design: colorful.light },
      { variant, mode: 'colorful dark', design: colorful.dark },
    ]
  },
)

test.each(['google', 'microsoft'] as const)(
  'the button of %s is white, also in a design with other colors',
  function staysWhite(platform) {
    const design = colorful.light
    const { plate } = pickSocialColors({ platform, variant: 'brand', design })

    expect(plate).toBe('#ffffff')
  },
)

test('Apple is black on a light page and white on a dark one', function standsOut() {
  const look = { platform: 'apple', variant: 'brand' } as const
  const onLight = pickSocialColors({ ...look, design: colorful.light })
  const onDark = pickSocialColors({ ...look, design: colorful.dark })

  expect(onLight.plate).toBe('#000000')
  expect(onDark.plate).toBe('#ffffff')
})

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

    test('Apple is only black and white, also in an app with other colors', function followsApple() {
      const look = { platform: 'apple', variant, design } as const
      const { plate, ink, logo } = pickSocialColors(look)

      expect([plate, ink].toSorted()).toEqual(['#000000', '#ffffff'])
      expect(logo).toBe(ink)
    })
  },
)
