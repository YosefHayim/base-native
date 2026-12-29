import heebo from '../../../assets/fonts/heebo-hebrew.woff2'
import notoSansArabic from '../../../assets/fonts/noto-arabic.woff2'
import redHatText from '../../../assets/fonts/red-hat-text.woff2'
import type { SiteFont } from '../site-font'

export const redHatTextFont: SiteFont = {
  id: 'red-hat-text',
  name: 'Red Hat Text',
  letters: {
    files: [
      { address: redHatText, script: 'latin', weights: '300 600' },
      { address: heebo, script: 'hebrew', weights: '300 600' },
      { address: notoSansArabic, script: 'arabic', weights: '300 600' },
    ],
    capitalHeight: 0.7,
    widthNextToArial: 0.997,
    titleWeight: 450,
    titleSpacing: -0.03,
  },
}
