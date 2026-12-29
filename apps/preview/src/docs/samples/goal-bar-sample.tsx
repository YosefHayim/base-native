import { GoalBar } from 'touchmade/goal-bar'

import copy from '@/copy/goal-bar.json'

import { FittedSample } from './sample-frame'

export function GoalBarSample() {
  return (
    <FittedSample sampleHeight={220} sampleWidth={300}>
      <GoalBar
        entrance="none"
        goals={copy.sampleGoals}
        label={copy.sampleLabel}
      />
    </FittedSample>
  )
}
