import { ChipGroup } from 'touchmade/chip-group'

import copy from '@/copy/chip-group.json'
import { interestChips } from '@/pages/chip-group-chips'

import { FittedSample } from './sample-frame'

export function ChipGroupSample() {
  return (
    <FittedSample sampleHeight={132} sampleWidth={236}>
      <ChipGroup
        chips={interestChips}
        defaultValue={['walks', 'music', 'gardens']}
        entrance="none"
        label={copy.limitLabel}
        showLabel={false}
        type="multiple"
      />
    </FittedSample>
  )
}
