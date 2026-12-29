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
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { ArrowDownMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'

interface MessageScrollerWords {
  goToFirstMessage: string
  goToLatestMessage: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    messageScroller: MessageScrollerWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  goToFirstMessage: 'Go to the first message',
  goToLatestMessage: 'Go to the latest message',
}

type MessageScrollerDirection = 'start' | 'end'

interface ScrollerMeasure {
  offsetY: number
  viewportHeight: number
  innerWidth: number
  innerHeight: number
}

interface ScrollerShare {
  isEndVisible: boolean
  isScrollable: boolean
  isStartVisible: boolean
  rememberInnerSize: (innerWidth: number, innerHeight: number) => void
  rememberMeasure: (nextMeasure: ScrollerMeasure) => void
  rememberViewportHeight: (nextHeight: number) => void
  scrollToEnd: () => void
  scrollToOffset: (nextOffsetY: number) => boolean
  scrollToStart: () => void
}

interface MessageScrollerControls {
  scrollToEnd: () => void
  scrollToStart: () => void
}

interface MessageScrollerVisibility {
  isEndVisible: boolean
  isStartVisible: boolean
}

interface MessageScrollerProviderProps {
  children: ReactNode
}

interface MessageScrollerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface MessageScrollerViewportProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MessageScrollerContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MessageScrollerItemProps {
  children: ReactNode
  scrollAnchor?: boolean
  style?: StyleProp<ViewStyle>
}

interface MessageScrollerButtonProps {
  // What a screen reader says for the arrow. Nothing is shown.
  label?: string
  children?: ReactNode
  direction?: MessageScrollerDirection
  onPress?: () => void
  words?: SomeWords<MessageScrollerWords>
  style?: StyleProp<ViewStyle>
}

interface MessageScrollerButtonFaceProps {
  children: ReactNode
  direction: MessageScrollerDirection
}

interface MessageScrollerMarkProps {
  direction: MessageScrollerDirection
}

interface MessageScrollerCustomFaceProps {
  children: ReactNode
  direction: MessageScrollerDirection
}

type ButtonPlace = Looks['buttonStart'] | Looks['buttonEnd']

type TurnLook = Looks['turned'] | null

function MessageScrollerMark({ direction }: MessageScrollerMarkProps) {
  const looks = useLooks(describeLooks)
  const turnLook = pickTurnLook(direction, looks)
  const isTurnMissing = turnLook == null

  if (isTurnMissing) {
    return <ArrowDownMark />
  }

  return (
    <View style={turnLook}>
      <ArrowDownMark />
    </View>
  )
}

function MessageScrollerCustomFace({
  children,
  direction,
}: MessageScrollerCustomFaceProps) {
  const looks = useLooks(describeLooks)
  const turnLook = pickTurnLook(direction, looks)

  const isTurnMissing = turnLook == null

  if (isTurnMissing) {
    return <View>{children}</View>
  }

  return <View style={turnLook}>{children}</View>
}

function MessageScrollerButtonFace({
  children,
  direction,
}: MessageScrollerButtonFaceProps) {
  const isMarkShown = children == null

  if (isMarkShown) {
    return <MessageScrollerMark direction={direction} />
  }

  return (
    <MessageScrollerCustomFace direction={direction}>
      {children}
    </MessageScrollerCustomFace>
  )
}

export function MessageScrollerProvider({
  children,
}: MessageScrollerProviderProps) {
  const isMotionReduced = useReducedMotion()
  const isScrollAnimated = isMotionReduced == false
  const scrollerRef = useRef<ScrollViewInstance | null>(null)
  const [measure, setMeasure] = useState(EMPTY_MEASURE)

  function rememberInnerSize(innerWidth: number, innerHeight: number) {
    function keepMeasure(currentMeasure: ScrollerMeasure) {
      return replaceInnerSize(currentMeasure, innerWidth, innerHeight)
    }

    setMeasure(keepMeasure)
  }

  function rememberMeasure(nextMeasure: ScrollerMeasure) {
    function keepMeasure(currentMeasure: ScrollerMeasure) {
      const isSame = readIsSameMeasure(currentMeasure, nextMeasure)

      if (isSame) {
        return currentMeasure
      }

      return nextMeasure
    }

    setMeasure(keepMeasure)
  }

  function rememberViewportHeight(nextHeight: number) {
    function keepMeasure(currentMeasure: ScrollerMeasure) {
      return replaceViewportHeight(currentMeasure, nextHeight)
    }

    setMeasure(keepMeasure)
  }

  function scrollToStart() {
    const scroller = scrollerRef.current

    const isMissingScroller = scroller == null

    if (isMissingScroller) {
      return
    }

    scroller.scrollTo({ y: 0, animated: isScrollAnimated })
  }

  function scrollToEnd() {
    const scroller = scrollerRef.current

    const isMissingScroller = scroller == null

    if (isMissingScroller) {
      return
    }

    scroller.scrollToEnd({ animated: isScrollAnimated })
  }

  function scrollToOffset(nextOffsetY: number) {
    const scroller = scrollerRef.current

    const isMissingScroller = scroller == null

    if (isMissingScroller) {
      return false
    }

    scroller.scrollTo({ y: nextOffsetY, animated: isScrollAnimated })

    return true
  }

  const share: ScrollerShare = {
    isEndVisible: readIsEndVisible(measure),
    isScrollable: readIsScrollable(measure),
    isStartVisible: readIsStartVisible(measure),
    rememberInnerSize,
    rememberMeasure,
    rememberViewportHeight,
    scrollToEnd,
    scrollToOffset,
    scrollToStart,
  }

  return (
    <SharedScroller value={share}>
      <SharedScrollerHost value={scrollerRef}>{children}</SharedScrollerHost>
    </SharedScroller>
  )
}

export function MessageScroller({
  children,
  style,
  entrance,
}: MessageScrollerProps) {
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance}>
      <View style={[looks.scroller, style]}>{children}</View>
    </Entrance>
  )
}

export function MessageScrollerViewport({
  children,
  style,
}: MessageScrollerViewportProps) {
  const looks = useLooks(describeLooks)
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
    shared.rememberViewportHeight(layoutEvent.nativeEvent.layout.height)
  }

  function publishInnerSize(innerWidth: number, innerHeight: number) {
    shared.rememberInnerSize(innerWidth, innerHeight)
  }

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      ref={scrollerRef}
      scrollEventThrottle={scrollFrameMilliseconds}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      style={[looks.viewport, style]}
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

export function MessageScrollerContent({
  children,
  style,
}: MessageScrollerContentProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.column, style]}>{children}</View>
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
    const isNotAnchor = scrollAnchor == false

    if (isNotAnchor) {
      return
    }

    const hasAnchored = hasAnchoredRef.current

    if (hasAnchored) {
      return
    }

    const placedOffset = placedOffsetRef.current

    const isUnplaced = placedOffset == null

    if (isUnplaced) {
      return
    }

    const didPlace = shared.scrollToOffset(placedOffset)

    const isNotPlaced = didPlace == false

    if (isNotPlaced) {
      return
    }

    hasAnchoredRef.current = true
  }

  useEffect(placeAnchor)

  function rememberRowLayout(layoutEvent: LayoutChangeEvent) {
    placedOffsetRef.current = layoutEvent.nativeEvent.layout.y

    placeAnchor()
  }

  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View onLayout={rememberRowLayout}>{children}</View>
  }

  return (
    <View onLayout={rememberRowLayout} style={style}>
      {children}
    </View>
  )
}

export function MessageScrollerButton({
  label,
  children,
  direction = 'end',
  onPress,
  words: ownWords,
  style,
}: MessageScrollerButtonProps) {
  const looks = useLooks(describeLooks)
  const controls = useMessageScroller()
  const visibility = useMessageScrollerVisibility()
  const words = useWords('messageScroller', englishWords, ownWords)
  const buttonChildren = children ?? null
  const isHidden = readIsButtonHidden(direction, visibility)

  function handlePress() {
    scrollToward(direction, controls)

    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [looks.button, looks.pressed, style]
    }

    return [looks.button, style]
  }

  if (isHidden) {
    return null
  }

  const place = pickButtonPlace(direction, looks)

  return (
    <View pointerEvents="box-none" style={place}>
      <Pressable
        accessibilityLabel={
          label ?? pickArrowLabel(direction, buttonChildren == null, words)
        }
        accessibilityRole="button"
        style={pickPressedLook}
        onPress={handlePress}
      >
        <MessageScrollerButtonFace direction={direction}>
          {buttonChildren}
        </MessageScrollerButtonFace>
      </Pressable>
    </View>
  )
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

const START_MARK_TURN = '180deg'
const buttonBorderWidth = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    scroller: {
      flexDirection: 'column',
      overflow: 'hidden',
    },
    viewport: {
      flexGrow: 1,
      flexShrink: 1,
      // Basis 0 stops the scroll view from growing with the lines.
      flexBasis: 0,
    },
    column: {
      flexDirection: 'column',
      gap: design.dialogGap,
    },
    button: {
      alignItems: 'center',
      justifyContent: 'center',
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      borderRadius: design.controlHeightSmall,
      borderWidth: buttonBorderWidth,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    pressed: {
      backgroundColor: design.secondary,
    },
    buttonStart: {
      position: 'absolute',
      top: design.dialogGap,
      start: 0,
      end: 0,
      alignItems: 'center',
    },
    buttonEnd: {
      position: 'absolute',
      bottom: design.dialogGap,
      start: 0,
      end: 0,
      alignItems: 'center',
    },
    turned: {
      transform: [{ rotate: START_MARK_TURN }],
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function readMeasure(scroll: NativeScrollEvent): ScrollerMeasure {
  return {
    offsetY: scroll.contentOffset.y,
    viewportHeight: scroll.layoutMeasurement.height,
    innerWidth: scroll.contentSize.width,
    innerHeight: scroll.contentSize.height,
  }
}

function readIsSameMeasure(
  left: ScrollerMeasure,
  right: ScrollerMeasure,
): boolean {
  const isOffsetChanged = left.offsetY != right.offsetY

  if (isOffsetChanged) {
    return false
  }

  const isViewportChanged = left.viewportHeight != right.viewportHeight

  if (isViewportChanged) {
    return false
  }

  const isInnerWidthChanged = left.innerWidth != right.innerWidth

  if (isInnerWidthChanged) {
    return false
  }

  const isInnerHeightChanged = left.innerHeight != right.innerHeight

  if (isInnerHeightChanged) {
    return false
  }

  return true
}

function replaceInnerSize(
  currentMeasure: ScrollerMeasure,
  innerWidth: number,
  innerHeight: number,
): ScrollerMeasure {
  const isHeightChanged = currentMeasure.innerHeight != innerHeight

  if (isHeightChanged) {
    return {
      offsetY: currentMeasure.offsetY,
      viewportHeight: currentMeasure.viewportHeight,
      innerWidth,
      innerHeight,
    }
  }

  const isSameWidth = currentMeasure.innerWidth == innerWidth

  if (isSameWidth) {
    return currentMeasure
  }

  return {
    offsetY: currentMeasure.offsetY,
    viewportHeight: currentMeasure.viewportHeight,
    innerWidth,
    innerHeight,
  }
}

function replaceViewportHeight(
  currentMeasure: ScrollerMeasure,
  nextHeight: number,
): ScrollerMeasure {
  const isSameHeight = currentMeasure.viewportHeight == nextHeight

  if (isSameHeight) {
    return currentMeasure
  }

  return {
    offsetY: currentMeasure.offsetY,
    viewportHeight: nextHeight,
    innerWidth: currentMeasure.innerWidth,
    innerHeight: currentMeasure.innerHeight,
  }
}

function readIsStartVisible(measure: ScrollerMeasure): boolean {
  const isAtStart = measure.offsetY <= EDGE_SLOP

  return isAtStart
}

function readIsEndVisible(measure: ScrollerMeasure): boolean {
  const isViewportUnmeasured = measure.viewportHeight == 0

  if (isViewportUnmeasured) {
    return false
  }

  const isInnerUnmeasured = measure.innerHeight == 0

  if (isInnerUnmeasured) {
    return false
  }

  const seenBottom = measure.offsetY + measure.viewportHeight
  const endLine = measure.innerHeight - EDGE_SLOP
  const isAtEnd = seenBottom >= endLine

  return isAtEnd
}

function readIsScrollable(measure: ScrollerMeasure): boolean {
  const isTaller = measure.innerHeight > measure.viewportHeight

  return isTaller
}

function useScrollerHost(): RefObject<ScrollViewInstance | null> {
  const scrollerRef = useContext(SharedScrollerHost)
  const isMissingHost = scrollerRef == null

  if (isMissingHost) {
    throw new Error(
      'useMessageScroller must sit inside MessageScrollerProvider',
    )
  }

  return scrollerRef
}

function useScrollerShare(): ScrollerShare {
  const shared = useContext(SharedScroller)

  const isMissingShare = shared == null

  if (isMissingShare) {
    throw new Error(
      'useMessageScroller must sit inside MessageScrollerProvider',
    )
  }

  return shared
}

function pickButtonPlace(
  direction: MessageScrollerDirection,
  looks: Looks,
): ButtonPlace {
  switch (direction) {
    case 'start':
      return looks.buttonStart

    case 'end':
      return looks.buttonEnd
  }
}

function pickTurnLook(
  direction: MessageScrollerDirection,
  looks: Looks,
): TurnLook {
  switch (direction) {
    case 'start':
      return looks.turned

    case 'end':
      return null
  }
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

// The last scroll event often stops a few pixels short of the inner height.
const EDGE_SLOP = 8

const EMPTY_MEASURE: ScrollerMeasure = {
  offsetY: 0,
  viewportHeight: 0,
  innerWidth: 0,
  innerHeight: 0,
}

// A missing parent is a bug, so the hooks throw instead of guessing.
const SharedScroller = createContext<ScrollerShare | null>(null)
const SharedScrollerHost =
  createContext<RefObject<ScrollViewInstance | null> | null>(null)

prepareLooks(describeLooks)
