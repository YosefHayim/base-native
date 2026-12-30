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
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { nameWithChoice } from '../design/spoken-name'
import { useReducedMotion } from '../hooks/use-reduced-motion'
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

export interface CarouselProps {
  children: ReactNode
  orientation?: CarouselOrientation
  style?: StyleProp<ViewStyle>
  visibleCount?: number
  entrance?: EntrancePreset
}

interface CarouselBoxProps extends CarouselProps {
  rootStyle: StyleProp<ViewStyle>
  // The space between slides when more than one shows.
  slideGap: number
}

export interface CarouselContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CarouselScrollerProps extends CarouselContentProps {
  viewportStyle: StyleProp<ViewStyle>
  peekTrackStyle: StyleProp<ViewStyle>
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
    const length = readStepLength(pageLength, visibleCount, slideGap)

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
          <View style={[rootStyle, style]}>{children}</View>
        </SharedCarouselScroller>
      </SharedCarousel>
    </Entrance>
  )
}

export function CarouselScroller({
  children,
  style,
  viewportStyle,
  peekTrackStyle,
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
      contentContainerStyle={isPaged == false && peekTrackStyle}
      horizontal={shared.orientation == 'horizontal'}
      pagingEnabled={isPaged}
      scrollEventThrottle={scrollEventThrottle}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      snapToInterval={snapInterval}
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
    if (isOnLastSlide) {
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
  const caption = readSlideLabel(labels, shared.slideIndex)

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

  function showDot(label: string) {
    const isCurrent = labels.indexOf(label) == shared.slideIndex

    return (
      <View
        key={label}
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

function readGap(visibleCount: number, slideGap: number): number {
  if (visibleCount == 1) {
    return 0
  }

  return slideGap
}

function readSlideSpan(
  pageLength: number,
  visibleCount: number,
  slideGap: number,
): number {
  const gap = readGap(visibleCount, slideGap)
  const gapSlots = visibleCount - 1
  const reserved = gap * gapSlots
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
  const gap = readGap(visibleCount, slideGap)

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
