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

type CarouselSampleOrientation = 'horizontal' | 'vertical'

interface CarouselSampleProps {
  caption: string
  orientation: CarouselSampleOrientation
}

const SLIDE_LABELS: readonly string[] = [
  copy.slideOne,
  copy.slideTwo,
  copy.slideThree,
]

const CAROUSEL_SAMPLES: readonly CarouselSampleProps[] = [
  { caption: copy.horizontal, orientation: 'horizontal' },
  { caption: copy.vertical, orientation: 'vertical' },
]

const sampleWidth = 280
const slideFrameHeight = 176
const frameBorderWidth = 1

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
  },
  sample: {
    width: sampleWidth,
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  frame: {
    borderWidth: frameBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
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
    margin: theme.actionGap,
    borderWidth: frameBorderWidth,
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

export function CarouselSample({ caption, orientation }: CarouselSampleProps) {
  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{caption}</Text>

      <Carousel orientation={orientation}>
        <View style={looks.frame}>
          <CarouselContent style={looks.viewport}>
            {SLIDE_LABELS.map(showSlide)}
          </CarouselContent>
        </View>

        <View style={looks.controls}>
          <CarouselPrevious />
          <CarouselNext />
        </View>
      </Carousel>
    </View>
  )
}

function showCarouselSample(sample: CarouselSampleProps) {
  return (
    <CarouselSample
      key={sample.orientation}
      caption={sample.caption}
      orientation={sample.orientation}
    />
  )
}

export function CarouselPreview() {
  return (
    <View style={looks.stack}>{CAROUSEL_SAMPLES.map(showCarouselSample)}</View>
  )
}
