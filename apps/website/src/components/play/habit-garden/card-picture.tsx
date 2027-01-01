import { HabitGarden } from 'touchmade/habit-garden'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

export function HabitGardenCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={198} cardPictureWidth={210}>
      <HabitGarden habits={copy.sampleHabits} size="sm" />
    </FittedCardPicture>
  )
}
