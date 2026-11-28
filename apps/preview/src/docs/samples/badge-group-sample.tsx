import { BadgeGroup } from 'base-native/badge-group'

import copy from '@/copy/badge-group.json'

import { FittedSample } from './sample-frame'

export function BadgeGroupSample() {
  return (
    <FittedSample sampleHeight={48} sampleWidth={270}>
      <BadgeGroup badge={copy.badge} entrance="none" label={copy.label} />
    </FittedSample>
  )
}

// The badge, the release label, the chevron, and the row padding.
