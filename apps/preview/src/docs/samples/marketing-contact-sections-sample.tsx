import { MarketingContactSection } from 'base-native/marketing-contact-sections'

import copy from '@/copy/marketing-contact-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingContactSectionsSample() {
  const shownLinks = copy.copyPlain.links.slice(0, 2)
  const linksOnlyCopy = {
    ...copy.copyPlain,
    fields: [],
    items: [],
    links: shownLinks,
    tabs: [],
  }

  return (
    <FittedSample
      sampleHeight={contactSampleHeight}
      sampleWidth={contactSampleWidth}
    >
      <MarketingContactSection
        copy={linksOnlyCopy}
        entrance="none"
        layout="simpleLinks"
      />
    </FittedSample>
  )
}

const contactSampleWidth = 460
const contactSampleHeight = 379
