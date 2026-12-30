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
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

type CarouselExampleOrientation = 'horizontal' | 'vertical'

interface CarouselExampleProps {
  caption: string
  orientation: CarouselExampleOrientation
  fillsTile?: boolean | undefined
  showsCaption?: boolean | undefined
  showsDots?: boolean | undefined
  visibleCount?: number | undefined
}

interface CarouselCase {
  api: string
  caption: string
  orientation: CarouselExampleOrientation
  showsDots?: boolean | undefined
  visibleCount?: number | undefined
}

const SLIDE_CAPTIONS: readonly string[] = [
  copy.showingFirst,
  copy.showingSecond,
  copy.showingThird,
]

const CAROUSEL_CASES: readonly CarouselCase[] = [
  {
    api: copy.horizontalApi,
    caption: copy.horizontal,
    orientation: 'horizontal',
  },
  {
    api: copy.verticalApi,
    caption: copy.vertical,
    orientation: 'vertical',
  },
  {
    api: copy.dotsApi,
    caption: copy.dots,
    orientation: 'horizontal',
    showsDots: true,
  },
  {
    api: copy.peekApi,
    caption: copy.peek,
    orientation: 'horizontal',
    visibleCount: 2,
  },
]

const sampleWidth = 280
const slideFrameHeight = 176

const styles = StyleSheet.create({
  sample: {
    width: sampleWidth,
    gap: design.captionGap,
  },
  filledSample: {
    width: '100%',
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  frame: {
    borderWidth: 1,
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
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.background,
  },
  slideName: {
    color: design.foreground,
    fontSize: design.pageTitleSize,
    fontWeight: '600',
  },
  slideLine: {
    paddingHorizontal: design.captionGap,
    color: design.mutedForeground,
    fontSize: design.labelSize,
    textAlign: 'center',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: design.actionGap,
  },
  // A vertical carousel has its buttons beside it, pointing up and down.
  sideBySide: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  besideFrame: {
    flex: 1,
  },
  stackedControls: {
    gap: design.actionGap,
  },
  turnedButton: {
    transform: [{ rotate: '90deg' }],
  },
})

function showSlide(slide: (typeof copy.slides)[number]) {
  return (
    <CarouselItem key={slide.name}>
      <View style={styles.plate}>
        <Text style={styles.slideName}>{slide.name}</Text>
        <Text style={styles.slideLine}>{slide.line}</Text>
      </View>
    </CarouselItem>
  )
}

function pickDirectionLooks(orientation: CarouselExampleOrientation) {
  if (orientation == 'vertical') {
    return {
      carousel: styles.sideBySide,
      frame: [styles.frame, styles.besideFrame],
      controls: styles.stackedControls,
      button: styles.turnedButton,
    }
  }

  return {
    carousel: undefined,
    frame: styles.frame,
    controls: styles.controls,
    button: undefined,
  }
}

function showExampleCaption(caption: string, showsCaption: boolean) {
  if (showsCaption == false) {
    return null
  }

  return <Text style={styles.caption}>{caption}</Text>
}

function pickExampleLook(fillsTile: boolean) {
  const fillsTheTile = fillsTile == true

  if (fillsTheTile) {
    return [styles.sample, styles.filledSample]
  }

  return styles.sample
}

function showDotRow(isShown: boolean) {
  if (isShown == false) {
    return null
  }

  return (
    <CarouselDots currentLabel={copy.currentSlide} labels={SLIDE_CAPTIONS} />
  )
}

export function CarouselExample({
  caption,
  orientation,
  fillsTile = false,
  showsCaption = true,
  showsDots = false,
  visibleCount = 1,
}: CarouselExampleProps) {
  const shownCaption = showExampleCaption(caption, showsCaption)
  const sampleLook = pickExampleLook(fillsTile)
  const directionLooks = pickDirectionLooks(orientation)

  return (
    <View style={sampleLook}>
      {shownCaption}

      <Carousel
        orientation={orientation}
        style={directionLooks.carousel}
        visibleCount={visibleCount}
      >
        <View style={directionLooks.frame}>
          <CarouselContent style={styles.viewport}>
            {copy.slides.map(showSlide)}
          </CarouselContent>
        </View>

        {showDotRow(showsDots == true)}

        <View style={directionLooks.controls}>
          <CarouselPrevious
            label={copy.previous}
            style={directionLooks.button}
          />
          <CarouselNext label={copy.next} style={directionLooks.button} />
        </View>
      </Carousel>
    </View>
  )
}

function showCarouselCase(example: CarouselCase) {
  return (
    <ExampleCase
      key={example.caption}
      api={example.api}
      name={example.caption}
      span="half"
    >
      <CarouselExample
        caption={example.caption}
        fillsTile
        orientation={example.orientation}
        showsCaption={false}
        showsDots={example.showsDots}
        visibleCount={example.visibleCount}
      />
    </ExampleCase>
  )
}

export function CarouselExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.carouselNote} title={copy.casesTitle}>
        {CAROUSEL_CASES.map(showCarouselCase)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
