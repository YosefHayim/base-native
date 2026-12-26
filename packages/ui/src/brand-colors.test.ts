import { describe, expect, test } from 'vitest'

import { pickBrandColors, readContrast } from './brand-colors'

const lightPage = { background: '#ffffff', quietSurface: '#efeff1' }
const darkPage = { background: '#09090b', quietSurface: '#27272a' }

const brands = [
  { name: 'black', brand: '#000000' },
  { name: 'white', brand: '#ffffff' },
  { name: 'navy', brand: '#1e3a8a' },
  { name: 'blue', brand: '#2563eb' },
  { name: 'yellow', brand: '#fde047' },
  { name: 'green', brand: '#16a34a' },
  { name: 'middle grey', brand: '#808080' },
]

const pages = [
  { page: 'light', ...lightPage },
  { page: 'dark', ...darkPage },
]

describe.each(pages)(
  'a brand color on a $page page',
  function onPage({ background, quietSurface }) {
    test.each(brands)(
      'words on a $name button can be read',
      function readsTheButton({ brand }) {
        const colors = pickBrandColors({ brand, background, quietSurface })

        const contrast = readContrast(colors.primaryForeground, colors.primary)

        expect(contrast).toBeGreaterThanOrEqual(4.5)
      },
    )

    test.each(brands)(
      'quiet words on $name, and on a card on it, can be read',
      function readsQuietWords({ brand }) {
        const colors = pickBrandColors({ brand, background, quietSurface })
        const quietWords = colors.primarySoftForeground

        const onBrand = readContrast(quietWords, colors.primary)
        const onCard = readContrast(quietWords, colors.primaryPanel)

        expect(onBrand).toBeGreaterThanOrEqual(4.5)
        expect(onCard).toBeGreaterThanOrEqual(4.5)
      },
    )

    test.each(brands)(
      'words in $name on the page, and on a quiet button, can be read',
      function readsTheWords({ brand }) {
        const colors = pickBrandColors({ brand, background, quietSurface })

        const onPage = readContrast(colors.primaryInk, background)
        const onQuietButton = readContrast(colors.primaryInk, quietSurface)

        expect(onPage).toBeGreaterThanOrEqual(4.5)
        expect(onQuietButton).toBeGreaterThanOrEqual(4.5)
      },
    )
  },
)

describe('a brand color', function brandColor() {
  test('stays exactly as given when it can already be seen', function keepsIt() {
    const colors = pickBrandColors({ brand: '#2563eb', ...lightPage })

    expect(colors.primary).toBe('#2563eb')
    expect(colors.primaryInk).toBe('#2563eb')
  })

  test('gets lighter on a dark page when it would disappear', function lightensIt() {
    const colors = pickBrandColors({ brand: '#1e3a8a', ...darkPage })

    const contrast = readContrast(colors.primary, darkPage.background)

    expect(contrast).toBeGreaterThanOrEqual(3)
  })

  test.each(['blue', '#fff', '#zzzzzz'])(
    '%s is refused with a clear message',
    function refusesIt(unreadableColor) {
      function pickFromIt() {
        pickBrandColors({ brand: unreadableColor, ...lightPage })
      }

      expect(pickFromIt).toThrow('Write the color like #2563eb')
    },
  )
})
