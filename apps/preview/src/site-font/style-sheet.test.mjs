import { readdirSync, readFileSync, statSync } from 'node:fs'
import { expect, test } from 'vitest'

import { createFontStyleSheet } from './style-sheet'

const fontFolder = new URL('../../assets/fonts/', import.meta.url)
const fontFaces = createFontStyleSheet().split('@font-face')

test.each([
  { script: 'hebrew', letters: 'unicode-range:U+0590-05FF' },
  { script: 'arabic', letters: 'unicode-range:U+0600-06FF' },
])(
  '$script is in every weight, and only loaded by a page that shows it',
  function loadsLate({ script, letters }) {
    for (const weight of [400, 500, 600]) {
      const facesOfWeight = fontFaces.filter(function isWanted(fontFace) {
        const isOfScript = fontFace.includes(`plex-${script}`)

        return isOfScript && fontFace.includes(`font-weight:${weight}`)
      })

      expect(facesOfWeight).toHaveLength(1)
      expect(facesOfWeight[0]).toContain(letters)
    }
  },
)

test('Arabic titles keep their letters joined', function keepsJoined() {
  const styleSheet = createFontStyleSheet()

  expect(styleSheet).toContain(':dir(rtl){letter-spacing:0!important}')
})

test('an English page loads less than 35 KB of letters', function staysLight() {
  const { size } = statSync(new URL('plex-sans.woff2', fontFolder))

  expect(size).toBeLessThan(35_000)
})

test('the free license stands next to the letters', function hasLicense() {
  const licenseText = readFileSync(
    new URL('plex-license.txt', fontFolder),
    'utf8',
  )

  expect(readdirSync(fontFolder)).toHaveLength(8)
  expect(licenseText).toContain('SIL OPEN FONT LICENSE')
})
