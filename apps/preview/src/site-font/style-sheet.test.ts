import { readdirSync, readFileSync, statSync } from 'node:fs'
import { expect, test } from 'vitest'

import { comparedFonts } from './comparison/compared-fonts'
import { phoneFont } from './fonts/phone-font'
import { plexSansFont } from './fonts/plex-sans'
import type { FontFile } from './site-font'
import { createFontStyleSheet } from './style-sheet'

const fontFolder = new URL('../../assets/fonts/', import.meta.url)

test('the font of the phone loads nothing', function loadsNothing() {
  const styleSheet = createFontStyleSheet(phoneFont)

  expect(styleSheet).toContain('--site-font:-apple-system')
  expect(styleSheet).not.toContain('@font-face')
})

test('Hebrew and Arabic letters are only loaded by a page that shows them', function loadsLate() {
  const styleSheet = createFontStyleSheet(plexSansFont)
  const fontFaces = styleSheet.split('@font-face')

  const hebrewFaces = fontFaces.filter(function isHebrew(fontFace) {
    return fontFace.includes('plex-hebrew')
  })

  const arabicFaces = fontFaces.filter(function isArabic(fontFace) {
    return fontFace.includes('plex-arabic')
  })

  expect(hebrewFaces).toHaveLength(3)
  expect(arabicFaces).toHaveLength(3)

  for (const hebrewFace of hebrewFaces) {
    expect(hebrewFace).toContain('unicode-range:U+0590-05FF')
  }

  for (const arabicFace of arabicFaces) {
    expect(arabicFace).toContain('unicode-range:U+0600-06FF')
  }
})

test('Hebrew and Arabic exist in every weight that English has', function sharesWeights() {
  for (const { font } of comparedFonts) {
    if (font.letters != null) {
      const { files } = font.letters

      expect(listWeights(files, 'hebrew')).toEqual(listWeights(files, 'latin'))
      expect(listWeights(files, 'arabic')).toEqual(listWeights(files, 'latin'))
    }
  }
})

function listWeights(files: readonly FontFile[], script: FontFile['script']) {
  const filesOfScript = files.filter(function isOfScript(file) {
    return file.script == script
  })

  return filesOfScript.map(function readWeights(file) {
    return file.weights
  })
}

test('Arabic titles keep their letters joined', function keepsJoined() {
  const styleSheet = createFontStyleSheet(plexSansFont)

  expect(styleSheet).toContain(':dir(rtl){letter-spacing:0!important}')
})

test('no font costs a visitor more than 50 KB for one script', function staysLight() {
  const fontFiles = readdirSync(fontFolder).filter(function isFont(fileName) {
    return fileName.endsWith('.woff2')
  })

  expect(fontFiles.length).toBeGreaterThan(0)

  for (const fontFile of fontFiles) {
    const { size } = statSync(new URL(fontFile, fontFolder))

    expect(size, fontFile).toBeLessThan(50_000)
  }
})

test('every compared font stands next to its free license', function hasLicense() {
  const licenseFolder = new URL('licenses/', fontFolder)
  const licenses = readdirSync(licenseFolder)

  expect(licenses.length).toBeGreaterThanOrEqual(comparedFonts.length - 1)

  for (const license of licenses) {
    const licenseText = readFileSync(new URL(license, licenseFolder), 'utf8')

    expect(licenseText, license).toContain('SIL OPEN FONT LICENSE')
  }
})
