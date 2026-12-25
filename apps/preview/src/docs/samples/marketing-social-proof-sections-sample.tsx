import { MarketingSocialProofSections } from 'base-native/marketing-social-proof-sections'

import copy from '@/copy/marketing-social-proof-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingSocialProofSectionsSample() {
  return (
    <FittedSample
      sampleHeight={socialProofSampleHeight}
      sampleWidth={socialProofSampleWidth}
    >
      <MarketingSocialProofSections
        eyebrow={copy.eyebrow}
        logos={copy.logos}
        mentions={copy.mentions}
        quote={copy.featuredQuote}
        quotes={copy.quotes}
        supporting={copy.supporting}
        title={copy.sectionTitle}
        variant="singleCard"
      />
    </FittedSample>
  )
}

const socialProofSampleWidth = 500
const socialProofSampleHeight = 400
