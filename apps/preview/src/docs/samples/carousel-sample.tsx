import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from 'base-native/carousel'
import { design } from 'base-native/design'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/carousel.json'

import { FittedSample } from './sample-frame'

export function CarouselSample() {
  return (
    <FittedSample
      sampleHeight={carouselSampleHeight}
      sampleWidth={carouselSampleWidth}
    >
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

const frameBorderWidth = 1

// The preview frame: 280 wide, with a 176 slide viewport.
const slideFrameHeight = 176
const carouselSampleWidth = 280
const carouselSampleHeight =
  slideFrameHeight +
  frameBorderWidth * 2 +
  design.actionGap +
  design.controlHeight

const looks = StyleSheet.create({
  frame: {
    borderWidth: frameBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.secondary,
    overflow: 'hidden',
  },
  viewport: {
    width: '100%',
    height: slideFrameHeight,
  },
  plate: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    margin: design.actionGap,
    borderWidth: frameBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.background,
  },
  slideLabel: {
    color: design.foreground,
    fontSize: design.pageTitleSize,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: design.actionGap,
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
