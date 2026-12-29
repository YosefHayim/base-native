import {
  type FontFile,
  type LoadedLetters,
  PHONE_FONTS,
  type SiteFont,
} from './site-font'

// A browser loads a file only when the page shows a letter of its range.
const LETTER_RANGES = {
  latin:
    'U+0000-024F,U+02BC-02DD,U+2000-2044,U+20A9,U+20AB-20BF,U+2100-22FF,U+2C60-2C7F',
  hebrew: 'U+0590-05FF,U+20AA,U+FB1D-FB4F',
  arabic: 'U+0600-06FF',
}

// The rules that put one font on the whole website. Every place that writes a
// font reads --site-font, so only this file decides what stands in it.
export function createFontStyleSheet(font: SiteFont, page = ':root'): string {
  const { id, letters } = font

  if (letters == null) {
    return `${page}{--site-font:${PHONE_FONTS};--site-title-weight:600}`
  }

  const fontFaces = letters.files.map(function writeFace(file) {
    return writeFontFace({ family: id, file, letters })
  })

  const titles = `${page} :is(h1,h2)`

  return [
    ...fontFaces,
    writeStandInFace(id, letters),
    `${page}{--site-font:"${id}","${id}-stand-in",${PHONE_FONTS};--site-title-weight:${letters.titleWeight}}`,
    `${titles}{font-weight:var(--site-title-weight)!important;letter-spacing:${letters.titleSpacing}em!important}`,
    // Arabic letters are joined, and Hebrew ones already stand close.
    `${titles}:dir(rtl){letter-spacing:0!important}`,
  ].join('')
}

interface FontFaceProps {
  family: string
  file: FontFile
  letters: LoadedLetters
}

function writeFontFace({ family, file, letters }: FontFaceProps) {
  const lineSpace = writeLineSpace(letters.capitalHeight, 1)

  return `@font-face{font-family:"${family}";src:url("${file.address}") format("woff2");font-weight:${file.weights};font-display:swap;unicode-range:${LETTER_RANGES[file.script]};${lineSpace}}`
}

// Arial in the width of the real letters, so no line breaks elsewhere once they
// have loaded.
function writeStandInFace(id: string, letters: LoadedLetters) {
  const { capitalHeight, widthNextToArial } = letters
  const lineSpace = writeLineSpace(capitalHeight, widthNextToArial)
  const width = writePercent(widthNextToArial)

  return `@font-face{font-family:"${id}-stand-in";src:local("Arial"),local("Liberation Sans"),local("Roboto");size-adjust:${width};${lineSpace}}`
}

// The space above and below the letters that the font of an iPhone has. Capital
// letters then stand in the middle of a button in every font.
const LINE_HEIGHT = 1.19

function writeLineSpace(capitalHeight: number, sizeChange: number) {
  const above = (LINE_HEIGHT + capitalHeight) / 2 / sizeChange
  const below = (LINE_HEIGHT - capitalHeight) / 2 / sizeChange

  return `ascent-override:${writePercent(above)};descent-override:${writePercent(below)};line-gap-override:0%`
}

function writePercent(part: number) {
  const percent = part * 100

  return `${percent.toFixed(1)}%`
}
