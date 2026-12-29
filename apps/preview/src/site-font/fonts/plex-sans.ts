import arabicMedium from '../../../assets/fonts/plex-arabic-medium.woff2'
import arabicRegular from '../../../assets/fonts/plex-arabic-regular.woff2'
import arabicSemibold from '../../../assets/fonts/plex-arabic-semibold.woff2'
import hebrewMedium from '../../../assets/fonts/plex-hebrew-medium.woff2'
import hebrewRegular from '../../../assets/fonts/plex-hebrew-regular.woff2'
import hebrewSemibold from '../../../assets/fonts/plex-hebrew-semibold.woff2'
import plexSans from '../../../assets/fonts/plex-sans.woff2'
import type { SiteFont } from '../site-font'

export const plexSansFont: SiteFont = {
  id: 'plex-sans',
  name: 'IBM Plex Sans',
  letters: {
    files: [
      { address: plexSans, script: 'latin', weights: '400' },
      { address: plexSans, script: 'latin', weights: '500' },
      { address: plexSans, script: 'latin', weights: '600' },
      { address: hebrewRegular, script: 'hebrew', weights: '400' },
      { address: hebrewMedium, script: 'hebrew', weights: '500' },
      { address: hebrewSemibold, script: 'hebrew', weights: '600' },
      { address: arabicRegular, script: 'arabic', weights: '400' },
      { address: arabicMedium, script: 'arabic', weights: '500' },
      { address: arabicSemibold, script: 'arabic', weights: '600' },
    ],
    capitalHeight: 0.698,
    widthNextToArial: 1,
    titleWeight: 400,
    titleSpacing: -0.032,
  },
}
