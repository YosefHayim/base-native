// How a carousel works. How it looks is in carousel.tsx.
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
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { nameWithChoice } from '../../design/spoken-name'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { splitPlace } from '../../motion/style-places'
import { Text } from '../../words-and-labels/text/text'
import {
  type CarouselTrack,
  pickScrollCount,
  readLastIndex,
  readSlideAt,
  readSlideOffset,
} from './places'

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
  slideGap: number
  stepLength: number
  visibleCount: number
  rememberSlideCount: (nextCount: number) => void
  rememberFrame: (nextFrame: FrameSize) => void
  rememberScrolling: (offset: { x: number; y: number }) => void
  scrollToSlide: (nextIndex: number) => void
}

export interface CarouselProps {
  children: ReactNode
  orientation?: CarouselOrientation
  style?: StyleProp<ViewStyle>
  visibleCount?: number
  entrance?: EntrancePreset
}

interface CarouselBoxProps extends CarouselProps {
  rootStyle: StyleProp<ViewStyle>
  // The space between two slides. With one slide in view it shows only while
  // they move.
  slideGap: number
}

export interface CarouselContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CarouselScrollerProps extends CarouselContentProps {
  viewportStyle: StyleProp<ViewStyle>
}

export interface CarouselItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CarouselSlideProps extends CarouselItemProps {
  slideStyle: StyleProp<ViewStyle>
}

export interface CarouselControlProps {
  children?: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface CarouselStepProps extends CarouselControlProps {
  icon: ReactNode
  buttonStyle: StyleProp<ViewStyle>
  blockedStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

interface CarouselButtonProps extends CarouselStepProps {
  isDisabled: boolean
  mark: string
  onPress: () => void
}

export interface CarouselDotsProps {
  currentLabel: string
  labels: readonly string[]
  style?: StyleProp<ViewStyle>
}

interface CarouselCaptionProps {
  currentLabel: string
  labels: readonly string[]
  style: StyleProp<TextStyle>
}

interface CarouselDotRowProps {
  labels: readonly string[]
  style: StyleProp<ViewStyle>
  dotStyle: StyleProp<ViewStyle>
  currentDotStyle: StyleProp<ViewStyle>
}

interface SlideMeasure {
  frame: FrameSize
  orientation: CarouselOrientation
  visibleCount: number
}

export function CarouselBox({
  children,
  orientation = 'horizontal',
  style,
  visibleCount = 1,
  entrance,
  rootStyle,
  slideGap,
}: CarouselBoxProps) {
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useRightToLeft()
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

    const lastIndex = readLastIndex(nextCount, visibleCount)

    if (slideIndexRef.current > lastIndex) {
      aimedIndexRef.current = null
      rememberSlideIndex(lastIndex)
      moveScroller(lastIndex, false)
    }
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

  function describeTrack(): CarouselTrack {
    const pageLength = readPageLength(orientation, frameRef.current)
    const isSidewaysFromRight = isRightToLeft && orientation == 'horizontal'

    return {
      stepLength: readStepLength(pageLength, visibleCount, slideGap),
      lastIndex: readLastIndex(slideCountRef.current, visibleCount),
      scrollCount: pickScrollCount(isSidewaysFromRight, Platform.OS == 'web'),
    }
  }

  function moveScroller(nextIndex: number, isAnimated: boolean) {
    const offset = readSlideOffset(nextIndex, describeTrack())

    if (orientation == 'horizontal') {
      scrollerRef.current?.scrollTo({ x: offset, y: 0, animated: isAnimated })
      return
    }

    scrollerRef.current?.scrollTo({ x: 0, y: offset, animated: isAnimated })
  }

  function rememberScrolling({ x, y }: { x: number; y: number }) {
    let offset = y

    if (orientation == 'horizontal') {
      offset = x
    }

    const nextIndex = readSlideAt(offset, describeTrack())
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
    rememberSlideIndex(nextIndex)

    if (scrollerRef.current == null || describeTrack().stepLength == 0) {
      return
    }

    aimedIndexRef.current = nextIndex
    moveScroller(nextIndex, isMotionReduced == false)
  }

  const pageLength = readPageLength(orientation, frame)
  const stepLength = readStepLength(pageLength, visibleCount, slideGap)
  const slideSize = createSlideSize(
    { frame, orientation, visibleCount },
    slideGap,
  )
  const share: CarouselShare = {
    orientation,
    slideIndex,
    slideCount,
    slideSize,
    slideGap,
    stepLength,
    visibleCount,
    rememberSlideCount,
    rememberFrame,
    rememberScrolling,
    scrollToSlide,
  }

  const { place, look } = splitPlace(style, rootStyle)

  return (
    <Entrance preset={entrance} style={place}>
      <SharedCarousel value={share}>
        <SharedCarouselScroller value={scrollerRef}>
          <View style={look}>{children}</View>
        </SharedCarouselScroller>
      </SharedCarousel>
    </Entrance>
  )
}

export function CarouselScroller({
  children,
  style,
  viewportStyle,
}: CarouselScrollerProps) {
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
    shared.rememberScrolling(scrollEvent.nativeEvent.contentOffset)
  }

  const isPaged = shared.visibleCount == 1
  const scrollEventThrottle = 16

  // A phone stops at snapToInterval, which counts the gap, and a swipe goes one
  // slide on. A browser doesn't know it and stops at slides with pagingEnabled.
  return (
    <ScrollView
      ref={scrollerRef}
      contentContainerStyle={{ gap: shared.slideGap }}
      decelerationRate={pickSlowDown(isPaged)}
      disableIntervalMomentum={isPaged}
      horizontal={shared.orientation == 'horizontal'}
      pagingEnabled={isPaged}
      scrollEventThrottle={scrollEventThrottle}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      snapToInterval={readSnapInterval(shared.stepLength)}
      style={[viewportStyle, style]}
      onLayout={handleContentLayout}
      onMomentumScrollEnd={handleScrollSettle}
      onScroll={handleScrollSettle}
    >
      {children}
    </ScrollView>
  )
}

export function CarouselSlide({
  children,
  style,
  slideStyle,
}: CarouselSlideProps) {
  const shared = useCarouselShare()

  return <View style={[slideStyle, shared.slideSize, style]}>{children}</View>
}

export function CarouselPreviousStep(settings: CarouselStepProps) {
  const shared = useCarouselShare()

  function handlePreviousPress() {
    if (shared.slideIndex == 0) {
      return
    }

    const nextIndex = shared.slideIndex - 1

    shared.scrollToSlide(nextIndex)
  }

  return (
    <CarouselButton
      {...settings}
      isDisabled={shared.slideIndex == 0}
      mark="‹"
      onPress={handlePreviousPress}
    />
  )
}

export function CarouselNextStep(settings: CarouselStepProps) {
  const shared = useCarouselShare()
  const isOnLastSlide = readIsOnLastSlide(
    shared.slideIndex,
    shared.slideCount,
    shared.visibleCount,
  )

  function handleNextPress() {
    if (isOnLastSlide || shared.slideCount == 0) {
      return
    }

    const nextIndex = shared.slideIndex + 1

    shared.scrollToSlide(nextIndex)
  }

  return (
    <CarouselButton
      {...settings}
      isDisabled={isOnLastSlide}
      mark="›"
      onPress={handleNextPress}
    />
  )
}

function CarouselButton({
  children,
  icon,
  isDisabled,
  label,
  mark,
  onPress,
  style,
  buttonStyle,
  blockedStyle,
  pressedStyle,
}: CarouselButtonProps) {
  const accessibleLabel = readControlLabel(label, mark)

  function pickLook({ pressed }: { pressed: boolean }) {
    return [
      buttonStyle,
      isDisabled && blockedStyle,
      pressed && pressedStyle,
      style,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={accessibleLabel}
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      style={pickLook}
      onPress={onPress}
    >
      {icon}
      {children ?? null}
    </Pressable>
  )
}

export function CarouselCaption({
  currentLabel,
  labels,
  style,
}: CarouselCaptionProps) {
  const shared = useCarouselShare()
  // Slides that were just taken away are only counted after this is drawn.
  const namedSlide = Math.min(shared.slideIndex, labels.length - 1)
  const caption = labels[namedSlide] ?? ''

  return (
    <Text
      accessibilityLabel={nameWithChoice(currentLabel, caption)}
      accessibilityLiveRegion="polite"
      style={style}
    >
      {caption}
    </Text>
  )
}

export function CarouselDotRow({
  labels,
  style,
  dotStyle,
  currentDotStyle,
}: CarouselDotRowProps) {
  const shared = useCarouselShare()

  function showDot(_label: string, dotIndex: number) {
    const dotName = `dot-${dotIndex}`
    const isCurrent = dotIndex == shared.slideIndex

    return (
      <View
        key={dotName}
        aria-selected={isCurrent}
        style={[dotStyle, isCurrent && currentDotStyle]}
      />
    )
  }

  return <View style={style}>{labels.map(showDot)}</View>
}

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

function readSlideSpan(
  pageLength: number,
  visibleCount: number,
  slideGap: number,
): number {
  const gapSlots = visibleCount - 1
  const reserved = slideGap * gapSlots
  const openLength = pageLength - reserved

  return openLength / visibleCount
}

function readStepLength(
  pageLength: number,
  visibleCount: number,
  slideGap: number,
): number {
  if (pageLength == 0) {
    return 0
  }

  const span = readSlideSpan(pageLength, visibleCount, slideGap)

  return span + slideGap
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

function readSlidePlate(measure: SlideMeasure, slideGap: number): ViewStyle {
  const pageLength = readPageLength(measure.orientation, measure.frame)
  const crossLength = readCrossLength(measure.orientation, measure.frame)
  const span = readSlideSpan(pageLength, measure.visibleCount, slideGap)

  if (measure.orientation == 'horizontal') {
    return { width: span, height: crossLength }
  }

  return { width: crossLength, height: span }
}

function createSlideSize(
  measure: SlideMeasure,
  slideGap: number,
): StyleProp<ViewStyle> | null {
  if (measure.frame.width == 0) {
    return null
  }

  if (measure.frame.height == 0) {
    return null
  }

  const plate = readSlidePlate(measure, slideGap)
  const slideLook = StyleSheet.create({
    plate,
  })

  return slideLook.plate
}

function readSnapInterval(stepLength: number): number | undefined {
  if (stepLength == 0) {
    return undefined
  }

  return stepLength
}

function pickSlowDown(isPaged: boolean): 'fast' | 'normal' {
  if (isPaged) {
    return 'fast'
  }

  return 'normal'
}

function readControlLabel(label: string | undefined, mark: string): string {
  if (label == null) {
    return mark
  }

  return label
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
