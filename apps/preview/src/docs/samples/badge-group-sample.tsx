import { BadgeGroup } from 'base-native/badge-group'

import copy from '@/copy/badge-group.json'

import { FittedSample } from './sample-frame'

export function BadgeGroupSample() {
  return (
    <FittedSample
      sampleHeight={badgeGroupSampleHeight}
      sampleWidth={badgeGroupSampleWidth}
    >
      <BadgeGroup badge={copy.badge} entrance="none" label={copy.label} />
    </FittedSample>
  )
}

// The badge, the release label, the chevron, and the row padding.
const badgeGroupSampleWidth = 270
const badgeGroupSampleHeight = 48
