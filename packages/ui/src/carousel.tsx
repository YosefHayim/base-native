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
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const controlBorderWidth = 1

type CarouselOrientation = 'horizontal' | 'vertical'

interface FrameSize {
  width: number
  height: number
}

interface CarouselShare {
  orientation: CarouselOrientation
  slideIndex: number
  slideCount: number
  pageLength: number
  slideSize: StyleProp<ViewStyle> | null
  rememberSlideCount: (nextCount: number) => void
  rememberFrame: (nextFrame: FrameSize) => void
  rememberSettledIndex: (nextIndex: number) => void
  scrollToSlide: (nextIndex: number) => void
}

interface CarouselProps {
  children: ReactNode
  orientation?: CarouselOrientation
  style?: StyleProp<ViewStyle>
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
  style?: StyleProp<ViewStyle>
}

interface CarouselStepProps {
  children: ReactNode
  isDisabled: boolean
  mark: string
  onPress: () => void
  style: StyleProp<ViewStyle> | undefined
}

const EMPTY_FRAME: FrameSize = { width: 0, height: 0 }

const SharedCarousel = createContext<CarouselShare | null>(null)
const SharedCarouselScroller =
  createContext<RefObject<ScrollViewInstance | null> | null>(null)

const looks = StyleSheet.create({
  root: {
    gap: theme.actionGap,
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
    width: theme.controlHeight,
    height: theme.controlHeight,
    borderRadius: theme.radiusMedium,
    borderWidth: controlBorderWidth,
    borderColor: theme.border,
    backgroundColor: theme.background,
  },
  disabled: {
    opacity: theme.disabledOpacity,
  },
  mark: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
})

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

function readSettledSlideIndex(
  scroll: NativeScrollEvent,
  orientation: CarouselOrientation,
): number {
  switch (orientation) {
    case 'horizontal':
      return readPageIndex(
        scroll.contentOffset.x,
        scroll.layoutMeasurement.width,
      )

    case 'vertical':
      return readPageIndex(
        scroll.contentOffset.y,
        scroll.layoutMeasurement.height,
      )
  }
}

function readIsOnLastSlide(slideIndex: number, slideCount: number): boolean {
  const lastIndex = slideCount - 1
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

function createSlideSize(frame: FrameSize): StyleProp<ViewStyle> | null {
  const isWidthMissing = frame.width == 0

  if (isWidthMissing) {
    return null
  }

  const isHeightMissing = frame.height == 0

  if (isHeightMissing) {
    return null
  }

  const slideLook = StyleSheet.create({
    plate: {
      width: frame.width,
      height: frame.height,
    },
  })

  return slideLook.plate
}

function pickControlLook(isDisabled: boolean): StyleProp<ViewStyle> {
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

export function Carousel({
  children,
  orientation = 'horizontal',
  style,
}: CarouselProps) {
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
    const length = readPageLength(orientation, frameRef.current)
    const isLengthMissing = length == 0

    if (isLengthMissing) {
      return
    }

    const scroller = scrollerRef.current
    const isMissingScroller = scroller == null

    if (isMissingScroller) {
      return
    }

    const offset = nextIndex * length

    aimedIndexRef.current = nextIndex
    rememberSlideIndex(nextIndex)

    const isHorizontal = orientation == 'horizontal'

    if (isHorizontal) {
      scroller.scrollTo({ x: offset, y: 0, animated: true })
      return
    }

    scroller.scrollTo({ x: 0, y: offset, animated: true })
  }

  const pageLength = readPageLength(orientation, frame)
  const slideSize = createSlideSize(frame)
  const share: CarouselShare = {
    orientation,
    slideIndex,
    slideCount,
    pageLength,
    slideSize,
    rememberSlideCount,
    rememberFrame,
    rememberSettledIndex,
    scrollToSlide,
  }

  return (
    <SharedCarousel.Provider value={share}>
      <SharedCarouselScroller.Provider value={scrollerRef}>
        <View style={[looks.root, style]}>{children}</View>
      </SharedCarouselScroller.Provider>
    </SharedCarousel.Provider>
  )
}

export function CarouselContent({ children, style }: CarouselContentProps) {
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
    )

    shared.rememberSettledIndex(settledIndex)
  }

  const scrollEventThrottle = 16

  return (
    <ScrollView
      ref={scrollerRef}
      horizontal={isHorizontal}
      pagingEnabled
      scrollEventThrottle={scrollEventThrottle}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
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
  const shared = useCarouselShare()

  return <View style={[looks.slide, shared.slideSize, style]}>{children}</View>
}

function CarouselStep({
  children,
  isDisabled,
  mark,
  onPress,
  style,
}: CarouselStepProps) {
  const chosenLook = pickControlLook(isDisabled)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      style={[chosenLook, style]}
      onPress={onPress}
    >
      <Text style={looks.mark}>{mark}</Text>
      {children}
    </Pressable>
  )
}

export function CarouselPrevious({ children, style }: CarouselControlProps) {
  const shared = useCarouselShare()
  const isOnFirstSlide = shared.slideIndex == 0
  const stepChildren = children ?? null

  function handlePreviousPress() {
    const isAtStart = shared.slideIndex == 0

    if (isAtStart) {
      return
    }

    const isLengthMissing = shared.pageLength == 0

    if (isLengthMissing) {
      return
    }

    const nextIndex = shared.slideIndex - 1

    shared.scrollToSlide(nextIndex)
  }

  return (
    <CarouselStep
      isDisabled={isOnFirstSlide}
      mark="‹"
      style={style}
      onPress={handlePreviousPress}
    >
      {stepChildren}
    </CarouselStep>
  )
}

export function CarouselNext({ children, style }: CarouselControlProps) {
  const shared = useCarouselShare()
  const isOnLastSlide = readIsOnLastSlide(shared.slideIndex, shared.slideCount)
  const stepChildren = children ?? null

  function handleNextPress() {
    const isAtEnd = readIsOnLastSlide(shared.slideIndex, shared.slideCount)

    if (isAtEnd) {
      return
    }

    const isLengthMissing = shared.pageLength == 0

    if (isLengthMissing) {
      return
    }

    const nextIndex = shared.slideIndex + 1

    shared.scrollToSlide(nextIndex)
  }

  return (
    <CarouselStep
      isDisabled={isOnLastSlide}
      mark="›"
      style={style}
      onPress={handleNextPress}
    >
      {stepChildren}
    </CarouselStep>
  )
}
