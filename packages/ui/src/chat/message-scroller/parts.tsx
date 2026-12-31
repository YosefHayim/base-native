// How a message scroller works. How it looks is in message-scroller.tsx.
import {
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

import type { SomeWords } from '../design/language'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import {
  englishMessageScrollerWords,
  type MessageScrollerWords,
} from './message-scroller-words'

export type MessageScrollerDirection = 'start' | 'end'

interface ScrollerMeasure {
  offsetY: number
  viewportHeight: number
  innerHeight: number
}

// How MessageScrollerList goes somewhere. The viewport scrolls by itself.
interface MessageListControls {
  goToMessage: (messageId: string) => void
  goToNewest: () => void
  goToOldest: () => void
}

interface ScrollerShare {
  isEndVisible: boolean
  isScrollable: boolean
  isStartVisible: boolean
  listControlsRef: RefObject<MessageListControls | null>
  rememberMeasure: (change: Partial<ScrollerMeasure>) => void
  scrollToEnd: () => void
  scrollToMessage: (messageId: string) => void
  scrollToOffset: (nextOffsetY: number) => boolean
  scrollToStart: () => void
}

interface MessageScrollerControls {
  scrollToEnd: () => void
  // Only for MessageScrollerList. It knows its messages by their id.
  scrollToMessage: (messageId: string) => void
  scrollToStart: () => void
}

interface MessageScrollerVisibility {
  isEndVisible: boolean
  isStartVisible: boolean
}

interface MessageScrollerProviderProps {
  children: ReactNode
}

interface MessageScrollerViewportBoxProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
}

interface MessageScrollerItemProps {
  children: ReactNode
  scrollAnchor?: boolean
  style?: StyleProp<ViewStyle>
}

export interface MessageScrollerButtonProps {
  // What a screen reader says for the arrow. Nothing is shown.
  label?: string
  children?: ReactNode
  direction?: MessageScrollerDirection
  onPress?: () => void
  words?: SomeWords<MessageScrollerWords>
  style?: StyleProp<ViewStyle>
}

interface MessageScrollerPressProps extends MessageScrollerButtonProps {
  // The arrow that points down. It is turned for the way up.
  arrow: ReactNode
  startPlaceStyle: StyleProp<ViewStyle>
  endPlaceStyle: StyleProp<ViewStyle>
  buttonStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

interface MessageScrollerFaceProps {
  children: ReactNode
  arrow: ReactNode
  direction: MessageScrollerDirection
}

// The last scroll event often stops a few pixels short of the inner height.
const EDGE_SLOP = 8

const EMPTY_MEASURE: ScrollerMeasure = {
  offsetY: 0,
  viewportHeight: 0,
  innerHeight: 0,
}

// A missing parent is a bug, so the hooks throw instead of guessing.
const SharedScroller = createContext<ScrollerShare | null>(null)
const SharedScrollerHost =
  createContext<RefObject<ScrollViewInstance | null> | null>(null)

export function MessageScrollerProvider({
  children,
}: MessageScrollerProviderProps) {
  const isMotionReduced = useReducedMotion()
  const isScrollAnimated = isMotionReduced == false
  const scrollerRef = useRef<ScrollViewInstance | null>(null)
  const listControlsRef = useRef<MessageListControls | null>(null)

  // Every step of a scroll changes the measure. Only these three answers draw
  // the messages again, so a scroll in the middle of a chat draws nothing.
  const measureRef = useRef(EMPTY_MEASURE)
  const [isStartVisible, setIsStartVisible] = useState(true)
  const [isEndVisible, setIsEndVisible] = useState(true)
  const [isScrollable, setIsScrollable] = useState(false)

  function rememberMeasure(change: Partial<ScrollerMeasure>) {
    const measure = { ...measureRef.current, ...change }

    measureRef.current = measure
    setIsStartVisible(readIsStartVisible(measure))
    setIsEndVisible(readIsEndVisible(measure))
    setIsScrollable(readIsScrollable(measure))
  }

  function scrollToMessage(messageId: string) {
    listControlsRef.current?.goToMessage(messageId)
  }

  function scrollToStart() {
    const listControls = listControlsRef.current

    if (listControls != null) {
      listControls.goToOldest()
      return
    }

    const scroller = scrollerRef.current

    if (scroller == null) {
      return
    }

    scroller.scrollTo({ y: 0, animated: isScrollAnimated })
  }

  function scrollToEnd() {
    const listControls = listControlsRef.current

    if (listControls != null) {
      listControls.goToNewest()
      return
    }

    const scroller = scrollerRef.current

    if (scroller == null) {
      return
    }

    scroller.scrollToEnd({ animated: isScrollAnimated })
  }

  function scrollToOffset(nextOffsetY: number) {
    const scroller = scrollerRef.current

    if (scroller == null) {
      return false
    }

    scroller.scrollTo({ y: nextOffsetY, animated: isScrollAnimated })

    return true
  }

  const share: ScrollerShare = {
    isEndVisible,
    isScrollable,
    isStartVisible,
    listControlsRef,
    rememberMeasure,
    scrollToEnd,
    scrollToMessage,
    scrollToOffset,
    scrollToStart,
  }

  return (
    <SharedScroller value={share}>
      <SharedScrollerHost value={scrollerRef}>{children}</SharedScrollerHost>
    </SharedScroller>
  )
}

export function MessageScrollerViewportBox({
  children,
  style,
}: MessageScrollerViewportBoxProps) {
  const shared = useScrollerShare()
  const scrollerRef = useScrollerHost()
  const scrollFrameMilliseconds = 16

  function rememberScroll(
    scrollEvent: NativeSyntheticEvent<NativeScrollEvent>,
  ) {
    const nextMeasure = readMeasure(scrollEvent.nativeEvent)

    shared.rememberMeasure(nextMeasure)
  }

  function rememberViewport(layoutEvent: LayoutChangeEvent) {
    shared.rememberMeasure({
      viewportHeight: layoutEvent.nativeEvent.layout.height,
    })
  }

  function publishInnerSize(_innerWidth: number, innerHeight: number) {
    shared.rememberMeasure({ innerHeight })
  }

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      ref={scrollerRef}
      scrollEventThrottle={scrollFrameMilliseconds}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      style={style}
      onContentSizeChange={publishInnerSize}
      onLayout={rememberViewport}
      onMomentumScrollEnd={rememberScroll}
      onScroll={rememberScroll}
      onScrollEndDrag={rememberScroll}
    >
      {children}
    </ScrollView>
  )
}

export function MessageScrollerItem({
  children,
  scrollAnchor = false,
  style,
}: MessageScrollerItemProps) {
  const shared = useScrollerShare()
  const hasAnchoredRef = useRef(false)
  const placedOffsetRef = useRef<number | null>(null)

  function placeAnchor() {
    if (scrollAnchor == false) {
      return
    }

    if (hasAnchoredRef.current) {
      return
    }

    const placedOffset = placedOffsetRef.current

    if (placedOffset == null) {
      return
    }

    const didPlace = shared.scrollToOffset(placedOffset)

    if (didPlace == false) {
      return
    }

    hasAnchoredRef.current = true
  }

  useEffect(placeAnchor)

  function rememberRowLayout(layoutEvent: LayoutChangeEvent) {
    placedOffsetRef.current = layoutEvent.nativeEvent.layout.y

    placeAnchor()
  }

  if (style == null) {
    return <View onLayout={rememberRowLayout}>{children}</View>
  }

  return (
    <View onLayout={rememberRowLayout} style={style}>
      {children}
    </View>
  )
}

// Left out while there is nowhere to go.
export function MessageScrollerPress({
  label,
  children,
  direction = 'end',
  onPress,
  words: passedWords,
  style,
  arrow,
  startPlaceStyle,
  endPlaceStyle,
  buttonStyle,
  pressedStyle,
}: MessageScrollerPressProps) {
  const controls = useMessageScroller()
  const visibility = useMessageScrollerVisibility()
  const words = useWords(
    'messageScroller',
    englishMessageScrollerWords,
    passedWords,
  )
  const buttonChildren = children ?? null

  function handlePress() {
    scrollToward(direction, controls)

    if (onPress == null) {
      return
    }

    onPress()
  }

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [buttonStyle, pressedStyle, style]
    }

    return [buttonStyle, style]
  }

  if (readIsButtonHidden(direction, visibility)) {
    return null
  }

  let placeStyle = endPlaceStyle

  if (direction == 'start') {
    placeStyle = startPlaceStyle
  }

  return (
    <View pointerEvents="box-none" style={placeStyle}>
      <Pressable
        accessibilityLabel={
          label ?? pickArrowLabel(direction, buttonChildren == null, words)
        }
        accessibilityRole="button"
        style={pickPressedLook}
        onPress={handlePress}
      >
        <MessageScrollerFace arrow={arrow} direction={direction}>
          {buttonChildren}
        </MessageScrollerFace>
      </Pressable>
    </View>
  )
}

// The app's own face, or the arrow. Both are turned over for the way up.
function MessageScrollerFace({
  children,
  arrow,
  direction,
}: MessageScrollerFaceProps) {
  if (direction == 'start') {
    return <View style={styles.turned}>{children ?? arrow}</View>
  }

  if (children == null) {
    return arrow
  }

  return <View>{children}</View>
}

// The app's own words or face are never covered by these.
function pickArrowLabel(
  direction: MessageScrollerDirection,
  isArrowShown: boolean,
  words: MessageScrollerWords,
): string | undefined {
  if (isArrowShown == false) {
    return undefined
  }

  if (direction == 'start') {
    return words.goToFirstMessage
  }

  return words.goToLatestMessage
}

const styles = StyleSheet.create({
  turned: {
    transform: [{ rotate: '180deg' }],
  },
})

function readMeasure(scroll: NativeScrollEvent): ScrollerMeasure {
  return {
    offsetY: scroll.contentOffset.y,
    viewportHeight: scroll.layoutMeasurement.height,
    innerHeight: scroll.contentSize.height,
  }
}

function readIsMeasured(measure: ScrollerMeasure): boolean {
  return measure.viewportHeight > 0 && measure.innerHeight > 0
}

// Before the sizes are known no button shows, or it would flash up in a chat
// that needs none.
function readIsStartVisible(measure: ScrollerMeasure): boolean {
  if (readIsMeasured(measure) == false) {
    return true
  }

  return measure.offsetY <= EDGE_SLOP
}

function readIsEndVisible(measure: ScrollerMeasure): boolean {
  if (readIsMeasured(measure) == false) {
    return true
  }

  const seenBottom = measure.offsetY + measure.viewportHeight
  const endLine = measure.innerHeight - EDGE_SLOP

  return seenBottom >= endLine
}

function readIsScrollable(measure: ScrollerMeasure): boolean {
  return measure.innerHeight > measure.viewportHeight
}

function useScrollerHost(): RefObject<ScrollViewInstance | null> {
  const scrollerRef = useContext(SharedScrollerHost)

  if (scrollerRef == null) {
    throw new Error(
      'useMessageScroller must sit inside MessageScrollerProvider',
    )
  }

  return scrollerRef
}

export function useScrollerShare(): ScrollerShare {
  const shared = useContext(SharedScroller)

  if (shared == null) {
    throw new Error(
      'useMessageScroller must sit inside MessageScrollerProvider',
    )
  }

  return shared
}

function readIsButtonHidden(
  direction: MessageScrollerDirection,
  visibility: MessageScrollerVisibility,
): boolean {
  switch (direction) {
    case 'start':
      return visibility.isStartVisible

    case 'end':
      return visibility.isEndVisible
  }
}

function scrollToward(
  direction: MessageScrollerDirection,
  controls: MessageScrollerControls,
): void {
  switch (direction) {
    case 'start':
      controls.scrollToStart()
      return

    case 'end':
      controls.scrollToEnd()
      return
  }
}

export function useMessageScroller(): MessageScrollerControls {
  const shared = useScrollerShare()

  return {
    scrollToEnd: shared.scrollToEnd,
    scrollToMessage: shared.scrollToMessage,
    scrollToStart: shared.scrollToStart,
  }
}

export function useMessageScrollerScrollable(): boolean {
  const shared = useScrollerShare()

  return shared.isScrollable
}

export function useMessageScrollerVisibility(): MessageScrollerVisibility {
  const shared = useScrollerShare()

  return {
    isEndVisible: shared.isEndVisible,
    isStartVisible: shared.isStartVisible,
  }
}
