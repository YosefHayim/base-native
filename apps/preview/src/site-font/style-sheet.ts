import arabicBold from '../../assets/fonts/site-arabic-bold.woff2'
import arabicMedium from '../../assets/fonts/site-arabic-medium.woff2'
import arabicRegular from '../../assets/fonts/site-arabic-regular.woff2'
import arabicSemibold from '../../assets/fonts/site-arabic-semibold.woff2'
import hebrewBold from '../../assets/fonts/site-hebrew-bold.woff2'
import hebrewMedium from '../../assets/fonts/site-hebrew-medium.woff2'
import hebrewRegular from '../../assets/fonts/site-hebrew-regular.woff2'
import hebrewSemibold from '../../assets/fonts/site-hebrew-semibold.woff2'
import latinLetters from '../../assets/fonts/site-latin.woff2'
import latinBold from '../../assets/fonts/site-latin-bold.woff2'

// The font of the whole website: IBM Plex Sans with its Hebrew and Arabic, cut
// down to our letters. This is the one place to change it. The kit keeps the
// font of the phone.

// Every page shows English letters at once, so this file starts to load first.
export const firstFontFile = latinLetters

const LATIN =
  'U+0000-024F,U+02BC-02DD,U+2000-20A9,U+20AB-20BF,U+2100-22FF,U+2713'
const HEBREW = 'U+0590-05FF,U+20AA,U+FB1D-FB4F'
const ARABIC = 'U+0600-06FF'

// The space above and below the letters is the one of the font of an iPhone, so
// words stand in the middle of a button as they do in the kit.
const SPACE_ABOVE = 94.4
const SPACE_BELOW = 24.6
const LINE_SPACE = `ascent-override:${SPACE_ABOVE}%;descent-override:${SPACE_BELOW}%;line-gap-override:0%`

interface StandIn {
  fontNames: string[]
  // How large it has to be for our texts to be as wide as in the real font.
  // With these sizes, the headings of all components break their lines alike.
  percent: number
}

// Shown until the letters have loaded: a font that is already there, just as
// wide. A line that breaks elsewhere would push the whole page down.
const standIns: StandIn[] = [
  // A Mac, an iPhone, Windows, and most of Linux.
  { fontNames: ['Arial', 'Liberation Sans'], percent: 100.6 },
  // An Android phone.
  { fontNames: ['Roboto'], percent: 101 },
  // The rest of Linux, such as the computers that check our pull requests.
  { fontNames: ['DejaVu Sans'], percent: 89 },
]

interface FontFace {
  file: string
  weight: number
  letters: string
}

// A browser loads a file only when the page shows one of its letters in that
// weight. It joins scripts of the same weight only, so English is listed for
// each weight too.
const fontFaces: FontFace[] = [
  { file: latinLetters, weight: 400, letters: LATIN },
  { file: latinLetters, weight: 500, letters: LATIN },
  { file: latinLetters, weight: 600, letters: LATIN },
  { file: latinBold, weight: 700, letters: LATIN },
  { file: hebrewRegular, weight: 400, letters: HEBREW },
  { file: hebrewMedium, weight: 500, letters: HEBREW },
  { file: hebrewSemibold, weight: 600, letters: HEBREW },
  { file: hebrewBold, weight: 700, letters: HEBREW },
  { file: arabicRegular, weight: 400, letters: ARABIC },
  { file: arabicMedium, weight: 500, letters: ARABIC },
  { file: arabicSemibold, weight: 600, letters: ARABIC },
  { file: arabicBold, weight: 700, letters: ARABIC },
]

function nameStandIn({ fontNames }: StandIn) {
  return `"Site stand-in ${fontNames[0]}"`
}

function writeStandIn(standIn: StandIn) {
  const { fontNames, percent } = standIn
  const share = percent / 100

  const sources = fontNames.map(function findOnDevice(fontName) {
    return `local("${fontName}")`
  })

  // The size also changes the space around the letters, so that is undone.
  const spaceAbove = (SPACE_ABOVE / share).toFixed(1)
  const spaceBelow = (SPACE_BELOW / share).toFixed(1)

  return `@font-face{font-family:${nameStandIn(standIn)};src:${sources.join(',')};size-adjust:${percent}%;ascent-override:${spaceAbove}%;descent-override:${spaceBelow}%;line-gap-override:0%}`
}

// An app shown on a device of the page keeps the titles of the kit.
const SITE_TITLES = ':is(h1,h2):not([data-testid=app-screen] *)'

export function createFontStyleSheet(): string {
  const loadedFaces = fontFaces.map(function writeFace({
    file,
    weight,
    letters,
  }) {
    return `@font-face{font-family:"Site";src:url("${file}") format("woff2");font-weight:${weight};font-display:swap;unicode-range:${letters};${LINE_SPACE}}`
  })

  const writtenStandIns = standIns.map(writeStandIn)
  const standInNames = standIns.map(nameStandIn).join(',')

  return [
    ...loadedFaces,
    ...writtenStandIns,
    `:root{--site-font:"Site",${standInNames},-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;--site-title-weight:400}`,
    `${SITE_TITLES}{font-weight:var(--site-title-weight)!important;letter-spacing:-.032em!important}`,
    // Arabic letters are joined, and Hebrew ones already stand close.
    `${SITE_TITLES}:dir(rtl){letter-spacing:0!important}`,
  ].join('')
}
