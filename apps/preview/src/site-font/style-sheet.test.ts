import { readdirSync, readFileSync, statSync } from 'node:fs'
import { expect, test } from 'vitest'

import { createFontStyleSheet } from './style-sheet'

const fontFolder = new URL('../../assets/fonts/', import.meta.url)
const styleSheet = createFontStyleSheet()
const fontFaces = styleSheet.split('@font-face')

test.each([
  { script: 'latin', letters: 'unicode-range:U+0000-024F' },
  { script: 'hebrew', letters: 'unicode-range:U+0590-05FF' },
  { script: 'arabic', letters: 'unicode-range:U+0600-06FF' },
])(
  '$script is in every weight of the kit, and only loaded by a page that shows it',
  function loadsLate({ script, letters }) {
    for (const weight of [400, 500, 600, 700]) {
      const facesOfWeight = fontFaces.filter(function isWanted(fontFace) {
        const isOfScript = fontFace.includes(`site-${script}`)

        return isOfScript && fontFace.includes(`font-weight:${weight}`)
      })

      expect(facesOfWeight).toHaveLength(1)
      expect(facesOfWeight[0]).toContain(letters)
    }
  },
)

test('bold letters have a file of their own, so a page without them stays light', function splitsBold() {
  const boldFaces = fontFaces.filter(function hasBoldFile(fontFace) {
    return fontFace.includes('site-latin-bold')
  })

  expect(boldFaces).toHaveLength(1)
  expect(boldFaces[0]).toContain('font-weight:700')
})

test.each(['Arial', 'Liberation Sans', 'Roboto', 'DejaVu Sans'])(
  'where only %s is there, it is drawn as wide as our letters until those load',
  function hasStandIn(fontName) {
    const standIn = fontFaces.find(function isOfFont(fontFace) {
      return fontFace.includes(`local("${fontName}")`)
    })

    if (standIn == undefined) {
      throw new Error(`No font stands in for ${fontName}.`)
    }

    const [, standInName] = standIn.split('"')

    expect(standIn).toContain('size-adjust:')
    expect(styleSheet).toContain(`"${standInName}",`)
  },
)

test('Arabic titles keep their letters joined', function keepsJoined() {
  expect(styleSheet).toContain(':dir(rtl){letter-spacing:0!important}')
})

test('the title of an app on a device keeps the weight of the kit', function keepsKitTitles() {
  expect(styleSheet).toContain(
    ':is(h1,h2):not([data-testid=app-screen] *){font-weight',
  )
})

test('an English page loads less than 35 KB of letters', function staysLight() {
  const { size } = statSync(new URL('site-latin.woff2', fontFolder))

  expect(size).toBeLessThan(35_000)
})

test('the license keeps its text, and no file takes the reserved name', function followsLicense() {
  const licenseText = readFileSync(
    new URL('license/OFL.txt', fontFolder),
    'utf8',
  )

  const filesWithReservedName = readdirSync(fontFolder).filter(
    function hasReservedName(fileName) {
      return fileName.includes('plex')
    },
  )

  expect(licenseText).toContain('Copyright © 2017 IBM Corp.')
  expect(licenseText).toContain('SIL OPEN FONT LICENSE')
  expect(filesWithReservedName).toEqual([])
})
