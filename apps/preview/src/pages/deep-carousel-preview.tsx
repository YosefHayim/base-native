import { DeepCarousel } from 'touchmade/deep-carousel'

import copy from '@/copy/deep-carousel.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { drawRooms } from './deep-carousel-rooms'

export function DeepCarouselPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <SampleCase api={copy.middleApi} name={copy.middleName} span="full">
          <DeepCarousel
            defaultValue={2}
            entrance="none"
            label={copy.middleName}
          >
            {drawRooms()}
          </DeepCarousel>
        </SampleCase>

        <SampleCase line={copy.twoLine} name={copy.twoName} span="half">
          <DeepCarousel
            cardHeight={260}
            cardWidth={200}
            entrance="none"
            label={copy.twoName}
          >
            {drawRooms(copy.rooms.slice(0, 2))}
          </DeepCarousel>
        </SampleCase>

        <SampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <DeepCarousel
            cardHeight={260}
            cardWidth={200}
            entrance="none"
            label={copy.oneName}
          >
            {drawRooms(copy.rooms.slice(0, 1))}
          </DeepCarousel>
        </SampleCase>

        <SampleCase api={copy.smallApi} name={copy.smallName} span="full">
          <DeepCarousel
            cardHeight={200}
            cardWidth={150}
            defaultValue={1}
            entrance="none"
            label={copy.smallName}
          >
            {drawRooms()}
          </DeepCarousel>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
