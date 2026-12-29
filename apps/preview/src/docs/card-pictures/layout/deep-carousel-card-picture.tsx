import { DeepCarousel } from 'touchmade/deep-carousel'

import copy from '@/copy/deep-carousel.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { drawRooms } from '@/examples/layout/deep-carousel-rooms'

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
