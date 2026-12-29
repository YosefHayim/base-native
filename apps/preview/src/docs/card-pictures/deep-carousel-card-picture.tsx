import { DeepCarousel } from 'touchmade/deep-carousel'

import copy from '@/copy/deep-carousel.json'
import { drawRooms } from '@/pages/deep-carousel-rooms'

import { FittedCardPicture } from './card-picture-frame'

export function DeepCarouselCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={250} cardPictureWidth={320}>
      <DeepCarousel
        cardHeight={190}
        cardWidth={170}
        defaultValue={2}
        entrance="none"
        label={copy.showcaseLabel}
      >
        {drawRooms()}
      </DeepCarousel>
    </FittedCardPicture>
  )
}
