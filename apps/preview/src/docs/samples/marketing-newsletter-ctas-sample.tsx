import { MarketingNewsletterCta } from 'base-native/marketing-newsletter-ctas'

import copy from '@/copy/marketing-newsletter-ctas.json'

import { FittedSample } from './sample-frame'

export function MarketingNewsletterCtasSample() {
  return (
    <FittedSample
      sampleHeight={newsletterSampleHeight}
      sampleWidth={newsletterSampleWidth}
    >
      <MarketingNewsletterCta
        entrance="none"
        layout="simpleCentered"
        words={copy.words}
      />
    </FittedSample>
  )
}

const newsletterSampleWidth = 420
const newsletterSampleHeight = 269
