import { GoalBar } from 'touchmade/goal-bar'

import copy from '@/copy/goal-bar.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function GoalBarCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={220} cardPictureWidth={300}>
      <GoalBar
        entrance="none"
        goals={copy.sampleGoals}
        label={copy.sampleLabel}
      />
    </FittedCardPicture>
  )
}
