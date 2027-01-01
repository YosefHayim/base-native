import { GoalBar } from 'touchmade/goal-bar'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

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
