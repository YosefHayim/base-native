import { TimeZoneRibbon } from 'touchmade/time-zone-ribbon'

import copy from '@/copy/time-zone-ribbon.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function TimeZoneRibbonCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={CARD_PICTURE_HEIGHT}
      cardPictureWidth={CARD_PICTURE_WIDTH}
    >
      <TimeZoneRibbon
        cities={cities}
        defaultValue={ALMOST_NOON}
        label={copy.showcaseLabel}
      />
    </FittedCardPicture>
  )
}

const CARD_PICTURE_WIDTH = 280
const CARD_PICTURE_HEIGHT = 224
const ALMOST_NOON = 690

const cities = [copy.homeCity, copy.awayCity, copy.thirdCity]
