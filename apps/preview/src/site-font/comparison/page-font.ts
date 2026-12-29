import { createFontStyleSheet } from '../style-sheet'
import { comparedFonts } from './compared-fonts'

export const SAVED_FONT_KEY = 'touchmade-compared-font'

const fontStyleSheets = comparedFonts.map(function writeRules({ font }) {
  return createFontStyleSheet(font, `:root[data-site-font=${font.id}]`)
})

export const comparisonStyleSheet = fontStyleSheets.join('')

// Runs before the first drawing, so a page opens in the font that was chosen on
// the page before. A page inside this one, such as the preview of a component,
// hears of a new choice and follows it, but has no switch of its own.
export const applySavedFontEarly = `
{
  function applySavedFont() {
    const savedFont = localStorage.getItem('${SAVED_FONT_KEY}') || 'phone'

    document.documentElement.setAttribute('data-site-font', savedFont)
  }

  applySavedFont()
  addEventListener('storage', applySavedFont)

  if (window.parent != window) {
    document.documentElement.setAttribute('data-inside-page', '')
  }
}
`
