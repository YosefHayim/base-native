import assistant from '../../../assets/fonts/assistant-hebrew.woff2'
import figtree from '../../../assets/fonts/figtree.woff2'
import vazirmatn from '../../../assets/fonts/vazirmatn-arabic.woff2'
import type { SiteFont } from '../site-font'

export const figtreeFont: SiteFont = {
  id: 'figtree',
  name: 'Figtree',
  letters: {
    files: [
      { address: figtree, script: 'latin', weights: '300 600' },
      { address: assistant, script: 'hebrew', weights: '300 600' },
      { address: vazirmatn, script: 'arabic', weights: '300 600' },
    ],
    capitalHeight: 0.7,
    widthNextToArial: 1.005,
    titleWeight: 450,
    titleSpacing: -0.03,
  },
}
