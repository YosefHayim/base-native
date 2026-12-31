import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { ChevronLeftIcon } from '../../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../../icons/single/chevron-right-glyph'
import {
  CarouselBox,
  CarouselCaption,
  type CarouselContentProps,
  type CarouselControlProps,
  CarouselDotRow,
  type CarouselDotsProps,
  type CarouselItemProps,
  CarouselNextStep,
  CarouselPreviousStep,
  type CarouselProps,
  CarouselScroller,
  CarouselSlide,
} from './parts'

export function Carousel(settings: CarouselProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <CarouselBox
      {...settings}
      rootStyle={styles.root}
      slideGap={design.actionGap}
    />
  )
}

export function CarouselContent(settings: CarouselContentProps) {
  const styles = useStyles(createStyles)

  return (
    <CarouselScroller
      {...settings}
      viewportStyle={styles.viewport}
      peekTrackStyle={styles.peekTrack}
    />
  )
}

export function CarouselItem(settings: CarouselItemProps) {
  const styles = useStyles(createStyles)

  return <CarouselSlide {...settings} slideStyle={styles.slide} />
}

export function CarouselPrevious(settings: CarouselControlProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()

  return (
    <CarouselPreviousStep
      {...settings}
      icon={<Chevron pointsLeft={isRightToLeft == false} />}
      buttonStyle={styles.control}
      blockedStyle={styles.disabled}
      pressedStyle={styles.pressed}
    />
  )
}

export function CarouselNext(settings: CarouselControlProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()

  return (
    <CarouselNextStep
      {...settings}
      icon={<Chevron pointsLeft={isRightToLeft} />}
      buttonStyle={styles.control}
      blockedStyle={styles.disabled}
      pressedStyle={styles.pressed}
    />
  )
}

function Chevron({ pointsLeft }: { pointsLeft: boolean }) {
  if (pointsLeft) {
    return <ChevronLeftIcon width={CHEVRON_SIZE} />
  }

  return <ChevronRightIcon width={CHEVRON_SIZE} />
}

// The name of the slide in view, with a row of dots under it.
export function CarouselDots({
  currentLabel,
  labels,
  style,
}: CarouselDotsProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.dots, style]}>
      <CarouselCaption
        currentLabel={currentLabel}
        labels={labels}
        style={styles.slideCaption}
      />
      <CarouselDotRow
        labels={labels}
        style={styles.dotLine}
        dotStyle={styles.dot}
        currentDotStyle={styles.currentDot}
      />
    </View>
  )
}

const CHEVRON_SIZE = 16
const DOT_SIZE = 8

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      gap: design.actionGap,
    },
    viewport: {
      alignSelf: 'stretch',
    },
    slide: {
      flexGrow: 0,
      flexShrink: 0,
    },
    control: {
      alignItems: 'center',
      justifyContent: 'center',
      width: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    pressed: {
      backgroundColor: design.secondary,
    },
    dots: {
      alignItems: 'center',
      gap: design.captionGap,
    },
    slideCaption: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    dotLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.captionGap,
    },
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      backgroundColor: design.switchTrack,
    },
    currentDot: {
      backgroundColor: design.primary,
    },
    // Between the slides when more than one shows.
    peekTrack: {
      gap: design.actionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
