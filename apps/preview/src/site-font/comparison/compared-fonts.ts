import { figtreeFont } from '../fonts/figtree'
import { hankenGroteskFont } from '../fonts/hanken-grotesk'
import { instrumentSansFont } from '../fonts/instrument-sans'
import { phoneFont } from '../fonts/phone-font'
import { plexSansFont } from '../fonts/plex-sans'
import { redHatTextFont } from '../fonts/red-hat-text'
import type { SiteFont } from '../site-font'

interface ComparedFont {
  font: SiteFont
  // What a visitor loads for English, and what a Hebrew or Arabic text adds.
  weight: string
}

export const comparedFonts: readonly ComparedFont[] = [
  { font: phoneFont, weight: 'Nothing to load' },
  {
    font: hankenGroteskFont,
    weight: '33 KB, Hebrew +9, Arabic +30',
  },
  {
    font: instrumentSansFont,
    weight: '31 KB, Hebrew +7, Arabic +34',
  },
  { font: figtreeFont, weight: '26 KB, Hebrew +7, Arabic +30' },
  {
    font: plexSansFont,
    weight: '48 KB, Hebrew +11, Arabic +48',
  },
  {
    font: redHatTextFont,
    weight: '33 KB, Hebrew +9, Arabic +34',
  },
]
