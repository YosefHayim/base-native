import { MarketingContentSection } from 'base-native/marketing-content-rich-text-sections'

import copy from '@/copy/marketing-content-rich-text-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingContentRichTextSectionsSample() {
  const article = copy.samples.simple01.content

  return (
    <FittedSample
      sampleHeight={contentSampleHeight}
      sampleWidth={contentSampleWidth}
    >
      <MarketingContentSection
        content={article}
        entrance="none"
        variant="simple01"
      />
    </FittedSample>
  )
}

const contentSampleWidth = 420
const contentSampleHeight = 359
