import { MarketingHeroHeader } from 'base-native/marketing-hero-headers'

import copy from '@/copy/marketing-hero-headers.json'

import { FittedSample } from './sample-frame'

export function MarketingHeroHeadersSample() {
  return (
    <FittedSample sampleHeight={heroSampleHeight} sampleWidth={heroSampleWidth}>
      <MarketingHeroHeader
        content={copy.hero}
        entrance="none"
        variant="simple-text-02"
      />
    </FittedSample>
  )
}

const heroSampleWidth = 420
const heroSampleHeight = 296
