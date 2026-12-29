import assistant from '../../../assets/fonts/assistant-hebrew.woff2'
import instrumentSans from '../../../assets/fonts/instrument-sans.woff2'
import notoSansArabic from '../../../assets/fonts/noto-arabic.woff2'
import type { SiteFont } from '../site-font'

export const instrumentSansFont: SiteFont = {
  id: 'instrument-sans',
  name: 'Instrument Sans',
  letters: {
    files: [
      { address: instrumentSans, script: 'latin', weights: '400 600' },
      { address: assistant, script: 'hebrew', weights: '400 600' },
      { address: notoSansArabic, script: 'arabic', weights: '400 600' },
    ],
    capitalHeight: 0.72,
    widthNextToArial: 1.0168,
    titleWeight: 450,
    titleSpacing: -0.032,
  },
}
