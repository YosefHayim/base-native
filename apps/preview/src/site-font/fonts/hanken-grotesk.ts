import hankenGrotesk from '../../../assets/fonts/hanken-grotesk.woff2'
import heebo from '../../../assets/fonts/heebo-hebrew.woff2'
import vazirmatn from '../../../assets/fonts/vazirmatn-arabic.woff2'
import type { SiteFont } from '../site-font'

export const hankenGroteskFont: SiteFont = {
  id: 'hanken-grotesk',
  name: 'Hanken Grotesk',
  letters: {
    files: [
      { address: hankenGrotesk, script: 'latin', weights: '300 600' },
      { address: heebo, script: 'hebrew', weights: '300 600' },
      { address: vazirmatn, script: 'arabic', weights: '300 600' },
    ],
    capitalHeight: 0.697,
    widthNextToArial: 1.009,
    titleWeight: 450,
    titleSpacing: -0.028,
  },
}
