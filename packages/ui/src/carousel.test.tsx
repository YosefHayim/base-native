import { render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from './carousel'

async function showsTheSlidesAndCaption() {
  const view = await render(
    <Carousel>
      <CarouselContent>
        <CarouselItem>
          <Text>First slide</Text>
        </CarouselItem>
        <CarouselItem>
          <Text>Second slide</Text>
        </CarouselItem>
      </CarouselContent>
      <CarouselDots currentLabel="Current slide" labels={['One', 'Two']} />
    </Carousel>,
  )

  expect(view.getByText('First slide')).toBeTruthy()
  expect(view.getByText('Second slide')).toBeTruthy()
  expect(view.getByText('One')).toBeTruthy()
}

async function disablesPreviousOnTheFirstSlide() {
  const view = await render(
    <Carousel>
      <CarouselContent>
        <CarouselItem>
          <Text>First slide</Text>
        </CarouselItem>
        <CarouselItem>
          <Text>Second slide</Text>
        </CarouselItem>
      </CarouselContent>
      <CarouselPrevious label="Previous" />
      <CarouselNext label="Next" />
    </Carousel>,
  )

  expect(view.getAllByRole('button')[0]!.props['accessibilityState']).toEqual(
    expect.objectContaining({ disabled: true }),
  )
}

describe('Carousel', function describeCarousel() {
  test('shows the slides and caption', showsTheSlidesAndCaption)
  test('disables previous on the first slide', disablesPreviousOnTheFirstSlide)
})
