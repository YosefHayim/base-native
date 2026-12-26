import { MarketingSocialProofSections } from 'base-native/marketing-social-proof-sections'

import copy from '@/copy/marketing-social-proof-sections.json'
import { flushSectionLook, MarketingSheet } from '@/docs/marketing-sheet'

export function MarketingSocialProofSectionsShowcase() {
  return (
    <MarketingSheet>
      <MarketingSocialProofSections
        eyebrow={copy.showcase.eyebrow}
        logos={copy.showcase.logos}
        mentions={[]}
        quote={copy.showcase.featuredQuote}
        quotes={copy.showcase.quotes}
        style={flushSectionLook}
        description={copy.showcase.description}
        title={copy.showcase.title}
        layout="multipleCards"
      />
    </MarketingSheet>
  )
}
