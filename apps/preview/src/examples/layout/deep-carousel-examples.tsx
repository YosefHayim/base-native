import { DeepCarousel } from 'touchmade/deep-carousel'

import copy from '@/copy/deep-carousel.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { drawRooms } from './deep-carousel-rooms'

export function DeepCarouselExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <ExampleCase api={copy.middleApi} name={copy.middleName} span="full">
          <DeepCarousel
            defaultValue={2}
            entrance="none"
            label={copy.middleName}
          >
            {drawRooms()}
          </DeepCarousel>
        </ExampleCase>

        <ExampleCase line={copy.twoLine} name={copy.twoName} span="half">
          <DeepCarousel
            cardHeight={260}
            cardWidth={200}
            entrance="none"
            label={copy.twoName}
          >
            {drawRooms(copy.rooms.slice(0, 2))}
          </DeepCarousel>
        </ExampleCase>

        <ExampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <DeepCarousel
            cardHeight={260}
            cardWidth={200}
            entrance="none"
            label={copy.oneName}
          >
            {drawRooms(copy.rooms.slice(0, 1))}
          </DeepCarousel>
        </ExampleCase>

        <ExampleCase api={copy.smallApi} name={copy.smallName} span="full">
          <DeepCarousel
            cardHeight={200}
            cardWidth={150}
            defaultValue={1}
            entrance="none"
            label={copy.smallName}
          >
            {drawRooms()}
          </DeepCarousel>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
