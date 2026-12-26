import { ApprovalCard } from 'base-native/approval-card'

import copy from '@/copy/approval-card.json'

import { FittedSample } from './sample-frame'

export function ApprovalCardSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <ApprovalCard
        changes={copy.sampleChanges}
        timeLabel={copy.sampleTime}
        title={copy.sampleTitle}
        value="approved"
      />
    </FittedSample>
  )
}

const sampleWidth = 250
const sampleHeight = 246
