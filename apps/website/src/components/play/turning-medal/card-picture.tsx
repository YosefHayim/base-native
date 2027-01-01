import { TurningMedal } from 'touchmade/turning-medal'

import copy from './words.json'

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
