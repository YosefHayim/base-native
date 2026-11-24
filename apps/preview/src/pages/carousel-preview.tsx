import {
  Carousel,
  CarouselContent,
  CarouselDots,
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
  showsDots?: boolean | undefined
  visibleCount?: number | undefined
}

const SLIDE_LABELS: readonly string[] = [
  copy.slideOne,
  copy.slideTwo,
  copy.slideThree,
]

const SLIDE_CAPTIONS: readonly string[] = [
  copy.showingFirst,
  copy.showingSecond,
  copy.showingThird,
]

const CAROUSEL_SAMPLES: readonly CarouselSampleProps[] = [
  { caption: copy.horizontal, orientation: 'horizontal' },
  { caption: copy.vertical, orientation: 'vertical' },
  { caption: copy.dots, orientation: 'horizontal', showsDots: true },
  { caption: copy.peek, orientation: 'horizontal', visibleCount: 2 },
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

function showDotRow(isShown: boolean) {
  const isHidden = isShown == false

  if (isHidden) {
    return null
  }

  return (
    <CarouselDots currentLabel={copy.currentSlide} labels={SLIDE_CAPTIONS} />
  )
}

export function CarouselSample({
  caption,
  orientation,
  showsDots = false,
  visibleCount = 1,
}: CarouselSampleProps) {
  const isDotRowShown = showsDots == true

  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{caption}</Text>

      <Carousel orientation={orientation} visibleCount={visibleCount}>
        <View style={looks.frame}>
          <CarouselContent style={looks.viewport}>
            {SLIDE_LABELS.map(showSlide)}
          </CarouselContent>
        </View>

        {showDotRow(isDotRowShown)}

        <View style={looks.controls}>
          <CarouselPrevious label={copy.previous} />
          <CarouselNext label={copy.next} />
        </View>
      </Carousel>
    </View>
  )
}

function showCarouselSample(sample: CarouselSampleProps) {
  return (
    <CarouselSample
      key={sample.caption}
      caption={sample.caption}
      orientation={sample.orientation}
      showsDots={sample.showsDots}
      visibleCount={sample.visibleCount}
    />
  )
}

export function CarouselPreview() {
  return (
    <View style={looks.stack}>{CAROUSEL_SAMPLES.map(showCarouselSample)}</View>
  )
}
