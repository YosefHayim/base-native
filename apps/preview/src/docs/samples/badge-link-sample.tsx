import { BadgeLink } from 'touchmade/badge-link'

import copy from '@/copy/badge-link.json'

import { FittedSample } from './sample-frame'

export function BadgeLinkSample() {
  return (
    <FittedSample
      sampleHeight={badgeLinkSampleHeight}
      sampleWidth={badgeLinkSampleWidth}
    >
      <BadgeLink badge={copy.badge} entrance="none" label={copy.label} />
    </FittedSample>
  )
}

// The badge, the release label, the chevron, and the row padding.
const badgeLinkSampleWidth = 270
const badgeLinkSampleHeight = 48
