import { DeepCarousel } from 'touchmade/deep-carousel'

import copy from '@/copy/deep-carousel.json'
import { drawRooms } from '@/pages/deep-carousel-rooms'

import { FittedSample } from './sample-frame'

export function DeepCarouselSample() {
  return (
    <FittedSample sampleHeight={250} sampleWidth={320}>
      <DeepCarousel
        cardHeight={190}
        cardWidth={170}
        defaultValue={2}
        entrance="none"
        label={copy.showcaseLabel}
      >
        {drawRooms()}
      </DeepCarousel>
    </FittedSample>
  )
}
