import { describe, expect, test } from 'vitest'

import { pickBrandColors, readContrast } from './brand-colors'

const lightPage = '#ffffff'
const darkPage = '#09090b'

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
  { page: 'light', background: lightPage },
  { page: 'dark', background: darkPage },
]

describe.each(pages)(
  'a brand color on a $page page',
  function onPage({ background }) {
    test.each(brands)(
      'words on a $name button can be read',
      function readsTheButton({ brand }) {
        const colors = pickBrandColors({ brand, background })

        const contrast = readContrast(colors.primaryForeground, colors.primary)

        expect(contrast).toBeGreaterThanOrEqual(4.5)
      },
    )

    test.each(brands)(
      'quiet words on $name, and on a card on it, can be read',
      function readsQuietWords({ brand }) {
        const colors = pickBrandColors({ brand, background })
        const quietWords = colors.primarySoftForeground

        const onBrand = readContrast(quietWords, colors.primary)
        const onCard = readContrast(quietWords, colors.primaryPanel)

        expect(onBrand).toBeGreaterThanOrEqual(4.5)
        expect(onCard).toBeGreaterThanOrEqual(4.5)
      },
    )

    test.each(brands)(
      'words in $name on the page can be read',
      function readsTheWords({ brand }) {
        const colors = pickBrandColors({ brand, background })

        const contrast = readContrast(colors.primaryInk, background)

        expect(contrast).toBeGreaterThanOrEqual(4.5)
      },
    )
  },
)

describe('a brand color', function brandColor() {
  test('stays exactly as given when it can already be seen', function keepsIt() {
    const colors = pickBrandColors({
      brand: '#2563eb',
      background: lightPage,
    })

    expect(colors.primary).toBe('#2563eb')
    expect(colors.primaryInk).toBe('#2563eb')
  })

  test('gets lighter on a dark page when it would disappear', function lightensIt() {
    const colors = pickBrandColors({ brand: '#1e3a8a', background: darkPage })

    const contrast = readContrast(colors.primary, darkPage)

    expect(contrast).toBeGreaterThanOrEqual(3)
  })

  test.each(['blue', '#fff', '#zzzzzz'])(
    '%s is refused with a clear message',
    function refusesIt(unreadableColor) {
      function pickFromIt() {
        pickBrandColors({ brand: unreadableColor, background: lightPage })
      }

      expect(pickFromIt).toThrow('Write the color like #2563eb')
    },
  )
})
