import { TurningMedal } from 'touchmade/turning-medal'

import copy from '@/copy/turning-medal.json'

export function TurningMedalCardPicture() {
  return (
    <TurningMedal
      date={copy.showcase.date}
      icon="trophy"
      label={copy.showcase.heading}
      metal={copy.gold}
      record={copy.showcase.record}
      size={132}
    />
  )
}
