import { MarketingCtaSections } from 'base-native/marketing-cta-sections'

import copy from '@/copy/marketing-cta-sections.json'

import { createPlayground } from '../playground-section/playground'

export const marketingCtaSectionsPlayground = createPlayground({
  control: MarketingCtaSections,
  apiRows: copy.api,
  importsByPath: {
    'base-native/marketing-cta-sections': { MarketingCtaSections },
  },
  start: (
    <MarketingCtaSections
      content={copy.playgroundContent}
      layout="simpleLogos01"
    />
  ),
  isWide: true,
})
