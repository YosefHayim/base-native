import {
  Children,
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { nameWithChoice } from '../design/spoken-name'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

type CarouselOrientation = 'horizontal' | 'vertical'

interface FrameSize {
  width: number
  height: number
}

interface CarouselShare {
  orientation: CarouselOrientation
  slideIndex: number
  slideCount: number
  slideSize: StyleProp<ViewStyle> | null
  stepLength: number
  visibleCount: number
  rememberSlideCount: (nextCount: number) => void
  rememberFrame: (nextFrame: FrameSize) => void
  rememberSettledIndex: (nextIndex: number) => void
  scrollToSlide: (nextIndex: number) => void
}

interface CarouselProps {
  children: ReactNode
  orientation?: CarouselOrientation
  style?: StyleProp<ViewStyle>
  visibleCount?: number
  entrance?: EntrancePreset
}

interface CarouselContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CarouselItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CarouselControlProps {
  children?: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface CarouselStepProps {
  children: ReactNode
  isDisabled: boolean
  label?: string | undefined
  mark: string
  onPress: () => void
  style: StyleProp<ViewStyle> | undefined
}

interface CarouselStepMarkProps {
  mark: string
}

interface CarouselDotsProps {
  currentLabel: string
  labels: readonly string[]
  style?: StyleProp<ViewStyle>
}

interface SlideMeasure {
  frame: FrameSize
  orientation: CarouselOrientation
  visibleCount: number
}

interface SlideDotProps {
  isCurrent: boolean
}

export function Carousel({
  children,
  orientation = 'horizontal',
  style,
  visibleCount = 1,
  entrance,
}: CarouselProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const scrollerRef = useRef<ScrollViewInstance | null>(null)
  const frameRef = useRef(EMPTY_FRAME)
  const slideIndexRef = useRef(0)
  const slideCountRef = useRef(0)
  const aimedIndexRef = useRef<number | null>(null)
  const [frame, setFrame] = useState(EMPTY_FRAME)
  const [slideIndex, setSlideIndex] = useState(0)
  const [slideCount, setSlideCount] = useState(0)

  function rememberSlideCount(nextCount: number) {
    if (nextCount == slideCountRef.current) {
      return
    }

    slideCountRef.current = nextCount
    setSlideCount(nextCount)
  }

  function rememberFrame(nextFrame: FrameSize) {
    if (isSameFrame(nextFrame, frameRef.current)) {
      return
    }

    frameRef.current = nextFrame
    setFrame(nextFrame)
  }

  function rememberSlideIndex(nextIndex: number) {
    if (nextIndex == slideIndexRef.current) {
      return
    }

    if (nextIndex < 0) {
      return
    }

    slideIndexRef.current = nextIndex
    setSlideIndex(nextIndex)
  }

  function rememberSettledIndex(nextIndex: number) {
    const aimedIndex = aimedIndexRef.current

    if (aimedIndex == null) {
      rememberSlideIndex(nextIndex)
      return
    }

    if (nextIndex != aimedIndex) {
      return
    }

    aimedIndexRef.current = null
    rememberSlideIndex(nextIndex)
  }

  function scrollToSlide(nextIndex: number) {
    const pageLength = readPageLength(orientation, frameRef.current)
    const length = readStepLength(pageLength, visibleCount, design)

    if (length == 0) {
      rememberSlideIndex(nextIndex)
      return
    }

    const scroller = scrollerRef.current

    if (scroller == null) {
      rememberSlideIndex(nextIndex)
      return
    }

    const offset = nextIndex * length

    aimedIndexRef.current = nextIndex
    rememberSlideIndex(nextIndex)

    const isAnimated = isMotionReduced == false

    if (orientation == 'horizontal') {
      scroller.scrollTo({ x: offset, y: 0, animated: isAnimated })
      return
    }

    scroller.scrollTo({ x: 0, y: offset, animated: isAnimated })
  }

  const pageLength = readPageLength(orientation, frame)
  const stepLength = readStepLength(pageLength, visibleCount, design)
  const slideSize = createSlideSize(
    { frame, orientation, visibleCount },
    design,
  )
  const share: CarouselShare = {
    orientation,
    slideIndex,
    slideCount,
    slideSize,
    stepLength,
    visibleCount,
    rememberSlideCount,
    rememberFrame,
    rememberSettledIndex,
    scrollToSlide,
  }

  return (
    <Entrance preset={entrance}>
      <SharedCarousel value={share}>
        <SharedCarouselScroller value={scrollerRef}>
          <View style={[styles.root, style]}>{children}</View>
        </SharedCarouselScroller>
      </SharedCarousel>
    </Entrance>
  )
}

export function CarouselContent({ children, style }: CarouselContentProps) {
  const styles = useStyles(createStyles)
  const shared = useCarouselShare()
  const scrollerRef = useCarouselScroller()
  const slideCount = Children.count(children)

  function publishSlideCount() {
    shared.rememberSlideCount(slideCount)
  }

  useEffect(publishSlideCount)

  function handleContentLayout(layoutEvent: LayoutChangeEvent) {
    const nextFrame = {
      width: layoutEvent.nativeEvent.layout.width,
      height: layoutEvent.nativeEvent.layout.height,
    }

    shared.rememberFrame(nextFrame)
  }

  function handleScrollSettle(
    scrollEvent: NativeSyntheticEvent<NativeScrollEvent>,
  ) {
    const settledIndex = readSettledSlideIndex(
      scrollEvent.nativeEvent,
      shared.orientation,
      shared.stepLength,
    )

    shared.rememberSettledIndex(settledIndex)
  }

  const isPaged = shared.visibleCount == 1
  const snapInterval = readSnapInterval(shared.stepLength, isPaged)
  const scrollEventThrottle = 16

  return (
    <ScrollView
      ref={scrollerRef}
      contentContainerStyle={isPaged == false && styles.peekTrack}
      horizontal={shared.orientation == 'horizontal'}
      pagingEnabled={isPaged}
      scrollEventThrottle={scrollEventThrottle}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      snapToInterval={snapInterval}
      style={[styles.viewport, style]}
      onLayout={handleContentLayout}
      onMomentumScrollEnd={handleScrollSettle}
      onScroll={handleScrollSettle}
    >
      {children}
    </ScrollView>
  )
}

export function CarouselItem({ children, style }: CarouselItemProps) {
  const styles = useStyles(createStyles)
  const shared = useCarouselShare()

  return <View style={[styles.slide, shared.slideSize, style]}>{children}</View>
}

function CarouselStep({
  children,
  isDisabled,
  label,
  mark,
  onPress,
  style,
}: CarouselStepProps) {
  const styles = useStyles(createStyles)
  const chosenLook = pickControlLook(isDisabled, styles)
  const accessibleLabel = readControlLabel(label, mark)

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [chosenLook, styles.pressed, style]
    }

    return [chosenLook, style]
  }

  return (
    <Pressable
      accessibilityLabel={accessibleLabel}
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      style={pickPressedLook}
      onPress={onPress}
    >
      <CarouselStepMark mark={mark} />
      {children}
    </Pressable>
  )
}

function SlideDot({ isCurrent }: SlideDotProps) {
  const styles = useStyles(createStyles)
  const tone = pickDotTone(isCurrent, styles)

  return <View aria-selected={isCurrent} style={tone} />
}

export function CarouselDots({
  currentLabel,
  labels,
  style,
}: CarouselDotsProps) {
  const styles = useStyles(createStyles)
  const shared = useCarouselShare()
  const caption = readSlideLabel(labels, shared.slideIndex)

  function showDot(label: string) {
    const index = labels.indexOf(label)

    return <SlideDot key={label} isCurrent={index == shared.slideIndex} />
  }

  return (
    <View style={[styles.dots, style]}>
      <Text
        accessibilityLabel={nameWithChoice(currentLabel, caption)}
        accessibilityLiveRegion="polite"
        style={styles.slideCaption}
      >
        {caption}
      </Text>

      <View style={styles.dotLine}>{labels.map(showDot)}</View>
    </View>
  )
}

export function CarouselPrevious({
  children,
  label,
  style,
}: CarouselControlProps) {
  const shared = useCarouselShare()
  const stepChildren = children ?? null

  function handlePreviousPress() {
    if (shared.slideIndex == 0) {
      return
    }

    const nextIndex = shared.slideIndex - 1

    shared.scrollToSlide(nextIndex)
  }

  return (
    <CarouselStep
      isDisabled={shared.slideIndex == 0}
      label={label}
      mark="‹"
      style={style}
      onPress={handlePreviousPress}
    >
      {stepChildren}
    </CarouselStep>
  )
}

export function CarouselNext({ children, label, style }: CarouselControlProps) {
  const shared = useCarouselShare()
  const isOnLastSlide = readIsOnLastSlide(
    shared.slideIndex,
    shared.slideCount,
    shared.visibleCount,
  )
  const stepChildren = children ?? null

  function handleNextPress() {
    const isAtEnd = readIsOnLastSlide(
      shared.slideIndex,
      shared.slideCount,
      shared.visibleCount,
    )

    if (isAtEnd) {
      return
    }

    const nextIndex = shared.slideIndex + 1

    shared.scrollToSlide(nextIndex)
  }

  return (
    <CarouselStep
      isDisabled={isOnLastSlide}
      label={label}
      mark="›"
      style={style}
      onPress={handleNextPress}
    >
      {stepChildren}
    </CarouselStep>
  )
}

const dotSide = 8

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
      width: dotSide,
      height: dotSide,
      borderRadius: dotSide / 2,
      backgroundColor: design.switchTrack,
    },
    pressed: {
      backgroundColor: design.secondary,
    },
    currentDot: {
      backgroundColor: design.primary,
    },
    peekTrack: {
      gap: design.actionGap,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function readPageLength(
  orientation: CarouselOrientation,
  frame: FrameSize,
): number {
  switch (orientation) {
    case 'horizontal':
      return frame.width

    case 'vertical':
      return frame.height
  }
}

function readPageIndex(offset: number, pageLength: number): number {
  if (pageLength == 0) {
    return 0
  }

  const page = Math.round(offset / pageLength)

  if (page < 0) {
    return 0
  }

  return page
}

function readCrossLength(
  orientation: CarouselOrientation,
  frame: FrameSize,
): number {
  switch (orientation) {
    case 'horizontal':
      return frame.height

    case 'vertical':
      return frame.width
  }
}

function readGap(visibleCount: number, design: Design): number {
  if (visibleCount == 1) {
    return 0
  }

  return design.actionGap
}

function readSlideSpan(
  pageLength: number,
  visibleCount: number,
  design: Design,
): number {
  const gap = readGap(visibleCount, design)
  const gapSlots = visibleCount - 1
  const reserved = gap * gapSlots
  const openLength = pageLength - reserved

  return openLength / visibleCount
}

function readStepLength(
  pageLength: number,
  visibleCount: number,
  design: Design,
): number {
  if (pageLength == 0) {
    return 0
  }

  const span = readSlideSpan(pageLength, visibleCount, design)
  const gap = readGap(visibleCount, design)

  return span + gap
}

function readSettledSlideIndex(
  scroll: NativeScrollEvent,
  orientation: CarouselOrientation,
  stepLength: number,
): number {
  switch (orientation) {
    case 'horizontal':
      return readPageIndex(scroll.contentOffset.x, stepLength)

    case 'vertical':
      return readPageIndex(scroll.contentOffset.y, stepLength)
  }
}

function readLastIndex(slideCount: number, visibleCount: number): number {
  const lastStart = slideCount - visibleCount

  if (lastStart < 0) {
    return 0
  }

  return lastStart
}

function readIsOnLastSlide(
  slideIndex: number,
  slideCount: number,
  visibleCount: number,
): boolean {
  if (slideCount == 0) {
    return false
  }

  const lastIndex = readLastIndex(slideCount, visibleCount)

  return slideIndex >= lastIndex
}

function isSameFrame(left: FrameSize, right: FrameSize): boolean {
  if (left.width != right.width) {
    return false
  }

  return left.height == right.height
}

function readSlidePlate(measure: SlideMeasure, design: Design): ViewStyle {
  const pageLength = readPageLength(measure.orientation, measure.frame)
  const crossLength = readCrossLength(measure.orientation, measure.frame)
  const span = readSlideSpan(pageLength, measure.visibleCount, design)

  if (measure.orientation == 'horizontal') {
    return { width: span, height: crossLength }
  }

  return { width: crossLength, height: span }
}

function createSlideSize(
  measure: SlideMeasure,
  design: Design,
): StyleProp<ViewStyle> | null {
  if (measure.frame.width == 0) {
    return null
  }

  if (measure.frame.height == 0) {
    return null
  }

  const plate = readSlidePlate(measure, design)
  const slideLook = StyleSheet.create({
    plate,
  })

  return slideLook.plate
}

function readSnapInterval(
  stepLength: number,
  isPaged: boolean,
): number | undefined {
  if (isPaged) {
    return undefined
  }

  if (stepLength == 0) {
    return undefined
  }

  return stepLength
}

function pickDotTone(isCurrent: boolean, styles: Styles): StyleProp<ViewStyle> {
  if (isCurrent) {
    return [styles.dot, styles.currentDot]
  }

  return styles.dot
}

function CarouselStepMark({ mark }: CarouselStepMarkProps) {
  if (mark == '‹') {
    return <ChevronLeftIcon width={16} />
  }

  return <ChevronRightIcon width={16} />
}

function readControlLabel(label: string | undefined, mark: string): string {
  if (label == null) {
    return mark
  }

  return label
}

function readSlideLabel(labels: readonly string[], slideIndex: number): string {
  const label = labels[slideIndex]

  if (label == null) {
    throw new Error('Carousel dots are missing a slide label')
  }

  return label
}

function pickControlLook(
  isDisabled: boolean,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (isDisabled) {
    return [styles.control, styles.disabled]
  }

  return styles.control
}

function useCarouselShare(): CarouselShare {
  const shared = useContext(SharedCarousel)

  if (shared == null) {
    throw new Error('Carousel parts must sit inside Carousel')
  }

  return shared
}

function useCarouselScroller(): RefObject<ScrollViewInstance | null> {
  const scrollerRef = useContext(SharedCarouselScroller)

  if (scrollerRef == null) {
    throw new Error('Carousel parts must sit inside Carousel')
  }

  return scrollerRef
}

const EMPTY_FRAME: FrameSize = { width: 0, height: 0 }

const SharedCarousel = createContext<CarouselShare | null>(null)
const SharedCarouselScroller =
  createContext<RefObject<ScrollViewInstance | null> | null>(null)

prepareStyles(createStyles)
