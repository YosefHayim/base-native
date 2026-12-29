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
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { nameWithChoice } from '../design/spoken-name'
import { Text } from '../design/text'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { ChevronLeftMark, ChevronRightMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'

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
  const looks = useLooks(describeLooks)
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
    const isSameCount = nextCount == slideCountRef.current

    if (isSameCount) {
      return
    }

    slideCountRef.current = nextCount
    setSlideCount(nextCount)
  }

  function rememberFrame(nextFrame: FrameSize) {
    const isUnchanged = isSameFrame(nextFrame, frameRef.current)

    if (isUnchanged) {
      return
    }

    frameRef.current = nextFrame
    setFrame(nextFrame)
  }

  function rememberSlideIndex(nextIndex: number) {
    const isSameIndex = nextIndex == slideIndexRef.current

    if (isSameIndex) {
      return
    }

    const isBeforeStart = nextIndex < 0

    if (isBeforeStart) {
      return
    }

    slideIndexRef.current = nextIndex
    setSlideIndex(nextIndex)
  }

  function rememberSettledIndex(nextIndex: number) {
    const aimedIndex = aimedIndexRef.current
    const isAiming = aimedIndex != null

    if (isAiming == false) {
      rememberSlideIndex(nextIndex)
      return
    }

    const isAimReached = nextIndex == aimedIndex

    if (isAimReached == false) {
      return
    }

    aimedIndexRef.current = null
    rememberSlideIndex(nextIndex)
  }

  function scrollToSlide(nextIndex: number) {
    const pageLength = readPageLength(orientation, frameRef.current)
    const length = readStepLength(pageLength, visibleCount, design)
    const isLengthMissing = length == 0

    if (isLengthMissing) {
      rememberSlideIndex(nextIndex)
      return
    }

    const scroller = scrollerRef.current
    const isMissingScroller = scroller == null

    if (isMissingScroller) {
      rememberSlideIndex(nextIndex)
      return
    }

    const offset = nextIndex * length

    aimedIndexRef.current = nextIndex
    rememberSlideIndex(nextIndex)

    const isHorizontal = orientation == 'horizontal'
    const isAnimated = isMotionReduced == false

    if (isHorizontal) {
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
      <SharedCarousel.Provider value={share}>
        <SharedCarouselScroller.Provider value={scrollerRef}>
          <View style={[looks.root, style]}>{children}</View>
        </SharedCarouselScroller.Provider>
      </SharedCarousel.Provider>
    </Entrance>
  )
}

export function CarouselContent({ children, style }: CarouselContentProps) {
  const looks = useLooks(describeLooks)
  const shared = useCarouselShare()
  const scrollerRef = useCarouselScroller()
  const slideCount = Children.count(children)
  const isHorizontal = shared.orientation == 'horizontal'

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
  const contentLook = pickContentLook(isPaged, looks)
  const snapInterval = readSnapInterval(shared.stepLength, isPaged)
  const scrollEventThrottle = 16

  return (
    <ScrollView
      ref={scrollerRef}
      contentContainerStyle={contentLook}
      horizontal={isHorizontal}
      pagingEnabled={isPaged}
      scrollEventThrottle={scrollEventThrottle}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      snapToInterval={snapInterval}
      style={[looks.viewport, style]}
      onLayout={handleContentLayout}
      onMomentumScrollEnd={handleScrollSettle}
      onScroll={handleScrollSettle}
    >
      {children}
    </ScrollView>
  )
}

export function CarouselItem({ children, style }: CarouselItemProps) {
  const looks = useLooks(describeLooks)
  const shared = useCarouselShare()

  return <View style={[looks.slide, shared.slideSize, style]}>{children}</View>
}

function CarouselStep({
  children,
  isDisabled,
  label,
  mark,
  onPress,
  style,
}: CarouselStepProps) {
  const looks = useLooks(describeLooks)
  const chosenLook = pickControlLook(isDisabled, looks)
  const accessibleLabel = readControlLabel(label, mark)

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [chosenLook, looks.pressed, style]
    }

    return [chosenLook, style]
  }

  return (
    <Pressable
      accessibilityLabel={accessibleLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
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
  const looks = useLooks(describeLooks)
  const tone = pickDotTone(isCurrent, looks)

  return <View accessibilityState={{ selected: isCurrent }} style={tone} />
}

export function CarouselDots({
  currentLabel,
  labels,
  style,
}: CarouselDotsProps) {
  const looks = useLooks(describeLooks)
  const shared = useCarouselShare()
  const caption = readSlideLabel(labels, shared.slideIndex)

  function showDot(label: string) {
    const index = labels.indexOf(label)
    const isCurrent = index == shared.slideIndex

    return <SlideDot key={label} isCurrent={isCurrent} />
  }

  return (
    <View style={[looks.dots, style]}>
      <Text
        accessibilityLabel={nameWithChoice(currentLabel, caption)}
        accessibilityLiveRegion="polite"
        style={looks.slideCaption}
      >
        {caption}
      </Text>

      <View style={looks.dotLine}>{labels.map(showDot)}</View>
    </View>
  )
}

export function CarouselPrevious({
  children,
  label,
  style,
}: CarouselControlProps) {
  const shared = useCarouselShare()
  const isOnFirstSlide = shared.slideIndex == 0
  const stepChildren = children ?? null

  function handlePreviousPress() {
    const isAtStart = shared.slideIndex == 0

    if (isAtStart) {
      return
    }

    const nextIndex = shared.slideIndex - 1

    shared.scrollToSlide(nextIndex)
  }

  return (
    <CarouselStep
      isDisabled={isOnFirstSlide}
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

const controlBorderWidth = 1
const dotSide = 8

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      borderWidth: controlBorderWidth,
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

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
  const isLengthMissing = pageLength == 0

  if (isLengthMissing) {
    return 0
  }

  const page = Math.round(offset / pageLength)

  const isBeforeStart = page < 0

  if (isBeforeStart) {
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
  const isSingle = visibleCount == 1

  if (isSingle) {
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
  const isMissing = pageLength == 0

  if (isMissing) {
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
  const isBeforeStart = lastStart < 0

  if (isBeforeStart) {
    return 0
  }

  return lastStart
}

function readIsOnLastSlide(
  slideIndex: number,
  slideCount: number,
  visibleCount: number,
): boolean {
  const isCountMissing = slideCount == 0

  if (isCountMissing) {
    return false
  }

  const lastIndex = readLastIndex(slideCount, visibleCount)
  const isAtEnd = slideIndex >= lastIndex

  return isAtEnd
}

function isSameFrame(left: FrameSize, right: FrameSize): boolean {
  const isSameWidth = left.width == right.width

  if (isSameWidth == false) {
    return false
  }

  return left.height == right.height
}

function readSlidePlate(measure: SlideMeasure, design: Design): ViewStyle {
  const pageLength = readPageLength(measure.orientation, measure.frame)
  const crossLength = readCrossLength(measure.orientation, measure.frame)
  const span = readSlideSpan(pageLength, measure.visibleCount, design)
  const isHorizontal = measure.orientation == 'horizontal'

  if (isHorizontal) {
    return { width: span, height: crossLength }
  }

  return { width: crossLength, height: span }
}

function createSlideSize(
  measure: SlideMeasure,
  design: Design,
): StyleProp<ViewStyle> | null {
  const isWidthMissing = measure.frame.width == 0

  if (isWidthMissing) {
    return null
  }

  const isHeightMissing = measure.frame.height == 0

  if (isHeightMissing) {
    return null
  }

  const plate = readSlidePlate(measure, design)
  const slideLook = StyleSheet.create({
    plate,
  })

  return slideLook.plate
}

function pickContentLook(
  isPaged: boolean,
  looks: Looks,
): StyleProp<ViewStyle> | undefined {
  if (isPaged) {
    return undefined
  }

  return looks.peekTrack
}

function readSnapInterval(
  stepLength: number,
  isPaged: boolean,
): number | undefined {
  if (isPaged) {
    return undefined
  }

  const isMissing = stepLength == 0

  if (isMissing) {
    return undefined
  }

  return stepLength
}

function pickDotTone(isCurrent: boolean, looks: Looks): StyleProp<ViewStyle> {
  if (isCurrent) {
    return [looks.dot, looks.currentDot]
  }

  return looks.dot
}

function CarouselStepMark({ mark }: CarouselStepMarkProps) {
  const isPrevious = mark == '‹'

  if (isPrevious) {
    return <ChevronLeftMark />
  }

  return <ChevronRightMark />
}

function readControlLabel(label: string | undefined, mark: string): string {
  const isMissing = label == null

  if (isMissing) {
    return mark
  }

  return label
}

function readSlideLabel(labels: readonly string[], slideIndex: number): string {
  const label = labels[slideIndex]
  const isMissing = label == null

  if (isMissing) {
    throw new Error('Carousel dots are missing a slide label')
  }

  return label
}

function pickControlLook(
  isDisabled: boolean,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isBlocked = isDisabled

  if (isBlocked) {
    return [looks.control, looks.disabled]
  }

  return looks.control
}

function useCarouselShare(): CarouselShare {
  const shared = useContext(SharedCarousel)
  const isMissingShare = shared == null

  if (isMissingShare) {
    throw new Error('Carousel parts must sit inside Carousel')
  }

  return shared
}

function useCarouselScroller(): RefObject<ScrollViewInstance | null> {
  const scrollerRef = useContext(SharedCarouselScroller)
  const isMissingScroller = scrollerRef == null

  if (isMissingScroller) {
    throw new Error('Carousel parts must sit inside Carousel')
  }

  return scrollerRef
}

const EMPTY_FRAME: FrameSize = { width: 0, height: 0 }

const SharedCarousel = createContext<CarouselShare | null>(null)
const SharedCarouselScroller =
  createContext<RefObject<ScrollViewInstance | null> | null>(null)

prepareLooks(describeLooks)
