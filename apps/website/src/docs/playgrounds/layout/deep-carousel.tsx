import { CardDescription, CardHeader, CardTitle } from 'touchmade/card'
import { DeepCarousel, DeepCarouselCard } from 'touchmade/deep-carousel'

import copy from '@/copy/deep-carousel.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const deepCarouselPlayground = createPlayground({
  control: DeepCarousel,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/card': { CardDescription, CardHeader, CardTitle },
    'touchmade/deep-carousel': { DeepCarousel, DeepCarouselCard },
  },
  kinds: {
    value: { type: 'number', least: 0, most: 4, step: 1 },
    cardWidth: { type: 'number', least: 140, most: 300, step: 20 },
    cardHeight: { type: 'number', least: 160, most: 360, step: 20 },
  },
  start: (
    <DeepCarousel
      cardHeight={240}
      cardWidth={200}
      label={copy.showcaseLabel}
      value={1}
      onValueChange={changesSetting('value')}
    >
      {copy.rooms.map(function drawRoom({ name, line }) {
        return (
          <DeepCarouselCard key={name} label={name}>
            <CardHeader>
              <CardTitle>{name}</CardTitle>
              <CardDescription>{line}</CardDescription>
            </CardHeader>
          </DeepCarouselCard>
        )
      })}
    </DeepCarousel>
  ),
  leavesOut: ['defaultValue'],
})
