import { HabitGarden } from 'touchmade/habit-garden'

import copy from '@/copy/habit-garden.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function HabitGardenCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={198} cardPictureWidth={210}>
      <HabitGarden habits={copy.sampleHabits} size="sm" />
    </FittedCardPicture>
  )
}
