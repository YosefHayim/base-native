import { MarketingFaqSection } from 'base-native/marketing-faq-sections'

import copy from '@/copy/marketing-faq-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingFaqSectionsSample() {
  return (
    <FittedSample sampleHeight={faqSampleHeight} sampleWidth={faqSampleWidth}>
      <MarketingFaqSection
        defaultOpenIds={openQuestionIds}
        design="accordion01"
        entrance="none"
        items={copy.ordersItems}
        title={copy.accordion01Heading}
      />
    </FittedSample>
  )
}

const openQuestionIds = ['delivery']
const faqSampleWidth = 380
const faqSampleHeight = 262
