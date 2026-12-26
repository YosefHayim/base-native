import { Card, CardDescription, CardHeader, CardTitle } from 'base-native/card'
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from 'base-native/carousel'
import { View, type ViewStyle } from 'react-native'

import copy from '@/copy/carousel.json'

import { createPlayground } from '../playground-section/playground'

const slideNames = [copy.showingFirst, copy.showingSecond, copy.showingThird]

const frameWidth: ViewStyle = { width: '100%', maxWidth: 360 }
const slideHeight = { height: 120 }
const arrowRow: ViewStyle = { flexDirection: 'row', gap: 8 }

export const carouselPlayground = createPlayground({
  control: Carousel,
  apiRows: copy.api,
  importsByPath: {
    'base-native/card': { Card, CardDescription, CardHeader, CardTitle },
    'base-native/carousel': {
      Carousel,
      CarouselContent,
      CarouselDots,
      CarouselItem,
      CarouselNext,
      CarouselPrevious,
    },
    'react-native': { View },
  },
  start: (
    <View style={frameWidth}>
      <Carousel visibleCount={1}>
        <CarouselContent style={slideHeight}>
          <CarouselItem>
            <Card>
              <CardHeader>
                <CardTitle>{copy.showingFirst}</CardTitle>
                <CardDescription>{copy.slides[0]?.line}</CardDescription>
              </CardHeader>
            </Card>
          </CarouselItem>
          <CarouselItem>
            <Card>
              <CardHeader>
                <CardTitle>{copy.showingSecond}</CardTitle>
                <CardDescription>{copy.slides[1]?.line}</CardDescription>
              </CardHeader>
            </Card>
          </CarouselItem>
          <CarouselItem>
            <Card>
              <CardHeader>
                <CardTitle>{copy.showingThird}</CardTitle>
                <CardDescription>{copy.slides[2]?.line}</CardDescription>
              </CardHeader>
            </Card>
          </CarouselItem>
        </CarouselContent>
        <CarouselDots currentLabel={copy.currentSlide} labels={slideNames} />
        <View style={arrowRow}>
          <CarouselPrevious label={copy.previous} />
          <CarouselNext label={copy.next} />
        </View>
      </Carousel>
    </View>
  ),
  kinds: { visibleCount: { type: 'number', least: 1, most: 3, step: 1 } },
})
