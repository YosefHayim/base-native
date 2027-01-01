import { StyleSheet, Text, View } from 'react-native'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from 'touchmade/carousel'
import { design } from 'touchmade/design'

import copy from '@/copy/carousel.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function CarouselCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={carouselCardPictureHeight}
      cardPictureWidth={carouselCardPictureWidth}
    >
      <Carousel entrance="none">
        <View style={styles.frame}>
          <CarouselContent style={styles.viewport}>
            {slideLabels.map(showSlide)}
          </CarouselContent>
        </View>

        <View style={styles.controls}>
          <CarouselPrevious label={copy.previous} />
          <CarouselNext label={copy.next} />
        </View>
      </Carousel>
    </FittedCardPicture>
  )
}

const frameBorderWidth = 1

// The frame of the card: 280 wide, with a 176 slide viewport.
const slideFrameHeight = 176
const carouselCardPictureWidth = 280
const carouselCardPictureHeight =
  slideFrameHeight +
  frameBorderWidth * 2 +
  design.actionGap +
  design.controlHeight

const styles = StyleSheet.create({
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
      <View style={styles.plate}>
        <Text style={styles.slideLabel}>{label}</Text>
      </View>
    </CarouselItem>
  )
}

const slideLabels: readonly string[] = [
  copy.slideOne,
  copy.slideTwo,
  copy.slideThree,
]
