import { MarketingFooter } from 'base-native/marketing-footers'

import copy from '@/copy/marketing-footers.json'

import { createPlayground } from '../playground-section/playground'

const footer = { ...copy.showcase.footer, socialLinks: copy.socialLinks }

export const marketingFootersPlayground = createPlayground({
  control: MarketingFooter,
  apiRows: copy.api,
  importsByPath: { 'base-native/marketing-footers': { MarketingFooter } },
  start: <MarketingFooter layout="large-01" copy={footer} />,
  kinds: {
    layout: {
      type: 'choice',
      choices: [
        'large-01',
        'large-02',
        'large-03',
        'large-04',
        'large-05',
        'large-06',
        'large-07',
        'large-08',
        'large-09',
        'large-10',
        'large-11',
        'large-12',
        'large-13',
        'large-14',
        'large-15',
        'large-16',
        'small-01',
        'small-02',
        'small-03',
        'small-04',
        'largeBranded-01',
        'largeBranded-02',
        'largeBranded-03',
        'largeBranded-04',
        'largeBranded-05',
        'largeBranded-06',
        'largeBranded-07',
        'largeBranded-08',
        'largeBranded-09',
        'largeBranded-10',
        'largeBranded-11',
        'largeBranded-12',
        'largeBranded-13',
        'largeBranded-14',
        'largeBranded-15',
        'largeBranded-16',
        'smallBranded-01',
        'smallBranded-02',
        'smallBranded-03',
        'smallBranded-04',
      ],
    },
  },
  isWide: true,
})
