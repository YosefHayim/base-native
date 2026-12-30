import { StyleSheet, Text, View } from 'react-native'
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from 'touchmade/carousel'
import { design } from 'touchmade/design'

import copy from '@/copy/carousel.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <Carousel entrance="none">
        <CarouselContent style={styles.track}>
          {copy.showcaseSteps.map(showStep)}
        </CarouselContent>

        <View style={styles.controls}>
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
      <View style={styles.step}>
        <Text style={styles.number}>{step.number}</Text>
        <Text style={styles.line}>{step.line}</Text>
      </View>
    </CarouselItem>
  )
}

const styles = StyleSheet.create({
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
