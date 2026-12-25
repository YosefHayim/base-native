import { MarketingCtaSections } from 'base-native/marketing-cta-sections'

import copy from '@/copy/marketing-cta-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingCtaSectionsSample() {
  return (
    <FittedSample sampleHeight={ctaSampleHeight} sampleWidth={ctaSampleWidth}>
      <MarketingCtaSections
        content={copy}
        design="simpleCentered"
        entrance="none"
      />
    </FittedSample>
  )
}

const ctaSampleWidth = 420
const ctaSampleHeight = 286
