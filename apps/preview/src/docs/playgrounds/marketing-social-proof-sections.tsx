import { MarketingSocialProofSections } from 'base-native/marketing-social-proof-sections'

import copy from '@/copy/marketing-social-proof-sections.json'

import { createPlayground } from '../playground-section/playground'

export const marketingSocialProofSectionsPlayground = createPlayground({
  control: MarketingSocialProofSections,
  apiRows: copy.api,
  importsByPath: {
    'base-native/marketing-social-proof-sections': {
      MarketingSocialProofSections,
    },
  },
  start: (
    <MarketingSocialProofSections
      layout="fullWidthLogos"
      eyebrow={copy.showcase.eyebrow}
      title={copy.showcase.title}
      description={copy.showcase.description}
      logos={copy.showcase.logos}
      quote={copy.showcase.featuredQuote}
      quotes={copy.showcase.quotes}
      mentions={copy.mentions}
    />
  ),
  isWide: true,
})
