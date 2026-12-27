import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from 'base-native/carousel'
import { design } from 'base-native/design'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/carousel.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Step {
  number: string
  title: string
  line: string
}

export function CarouselShowcase() {
  const stepTitles = copy.showcaseSteps.map(function toTitle(step) {
    return step.title
  })

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <Carousel entrance="none">
        <CarouselContent style={looks.track}>
          {copy.showcaseSteps.map(showStep)}
        </CarouselContent>

        <View style={looks.controls}>
          <CarouselPrevious label={copy.previous} />
          <CarouselDots currentLabel={copy.currentSlide} labels={stepTitles} />
          <CarouselNext label={copy.next} />
        </View>
      </Carousel>
    </ShowcaseSheet>
  )
}

function showStep(step: Step) {
  return (
    <CarouselItem key={step.number}>
      <View style={looks.step}>
        <Text style={looks.number}>{step.number}</Text>
        <Text style={looks.line}>{step.line}</Text>
      </View>
    </CarouselItem>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  track: {
    height: 168,
  },
  step: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: design.radiusLarge,
    backgroundColor: design.secondary,
  },
  number: {
    color: design.foreground,
    fontSize: 34,
    fontWeight: '600',
  },
  line: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
})
