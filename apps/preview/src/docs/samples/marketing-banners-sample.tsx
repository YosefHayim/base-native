import { MarketingBanner } from 'base-native/marketing-banners'

import copy from '@/copy/marketing-banners.json'

import { FittedSample } from './sample-frame'

export function MarketingBannersSample() {
  return (
    <FittedSample
      sampleHeight={bannerSampleHeight}
      sampleWidth={bannerSampleWidth}
    >
      <MarketingBanner
        content="dualAction"
        entrance="none"
        eyebrow={copy.eyebrow}
        primaryLabel={copy.primaryLabel}
        secondaryLabel={copy.secondaryLabel}
        description={copy.supporting}
        variant="default"
        title={copy.headline}
        width="standard"
      />
    </FittedSample>
  )
}

const bannerSampleWidth = 300
const bannerSampleHeight = 207
