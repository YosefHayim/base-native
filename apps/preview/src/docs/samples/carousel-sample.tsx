import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from 'base-native/carousel'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/carousel.json'

import { FittedSample } from './sample-frame'

export function CarouselSample() {
  return (
    <FittedSample sampleHeight={carouselSampleHeight} sampleWidth={280}>
      <Carousel entrance="none">
        <View style={looks.frame}>
          <CarouselContent style={looks.viewport}>
            {slideLabels.map(showSlide)}
          </CarouselContent>
        </View>

        <View style={looks.controls}>
          <CarouselPrevious label={copy.previous} />
          <CarouselNext label={copy.next} />
        </View>
      </Carousel>
    </FittedSample>
  )
}

const FRAME_BORDER_WIDTH = 1

// The preview frame: 280 wide, with a 176 slide viewport.

const carouselSampleHeight =
  176 + FRAME_BORDER_WIDTH * 2 + theme.actionGap + theme.controlHeight

const looks = StyleSheet.create({
  frame: {
    borderWidth: FRAME_BORDER_WIDTH,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
    overflow: 'hidden',
  },
  viewport: {
    width: '100%',
    height: 176,
  },
  plate: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    margin: theme.actionGap,
    borderWidth: FRAME_BORDER_WIDTH,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  slideLabel: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.actionGap,
  },
})

function showSlide(label: string) {
  return (
    <CarouselItem key={label}>
      <View style={looks.plate}>
        <Text style={looks.slideLabel}>{label}</Text>
      </View>
    </CarouselItem>
  )
}

const slideLabels: readonly string[] = [
  copy.slideOne,
  copy.slideTwo,
  copy.slideThree,
]
