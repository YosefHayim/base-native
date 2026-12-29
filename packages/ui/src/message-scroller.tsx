import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  FlatList,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { PlacedMessage } from './conversation-lines'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import type { SomeWords } from './language'
import { ArrowDownMark } from './marks'
import { createRowPlaces } from './message-row-places'
import { pickReadingOrderScroll } from './reading-order-scroll'
import { useConversationPlace } from './use-conversation-place'
import { useReducedMotion } from './use-reduced-motion'
import { useWords } from './use-words'

interface MessageScrollerWords {
  goToFirstMessage: string
  goToLatestMessage: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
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

interface MessageScrollerListProps<Message extends PlacedMessage> {
  // The oldest first. One that is yours comes into sight when you send it.
  messages: readonly Message[]
  renderMessage: (message: Message) => ReactNode
  // Over the oldest message, such as a button that loads more.
  header?: ReactNode
  // Under the newest message, such as somebody who is writing.
  footer?: ReactNode
  onReachOldest?: () => void
  itemStyle?: StyleProp<ViewStyle>
  style?: StyleProp<ViewStyle>
}

interface ScrollerListLine<Message extends PlacedMessage> {
  kind: 'message'
  key: string
  message: Message
}

interface ListMeasure {
  // How far the newest message is scrolled away.
  scrolledUp: number
  viewportHeight: number
  innerHeight: number
}

interface DrawnMessageProps<Message extends PlacedMessage> {
  message: Message
  renderMessage: (message: Message) => ReactNode
  style: StyleProp<ViewStyle>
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

    const isMissingScroller = scroller == null

    if (isMissingScroller) {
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

// For chats of any length: only the messages near the screen are drawn. It
// stands in place of the viewport, the content and the items.
export function MessageScrollerList<Message extends PlacedMessage>(
  props: MessageScrollerListProps<Message>,
) {
  const { messages } = props
  const [lastMessages, setLastMessages] = useState(messages)
  const [chatNumber, setChatNumber] = useState(0)

  // A chat that is empty while it loads says nothing about which one it is.
  if (messages != lastMessages && messages.length > 0) {
    setLastMessages(messages)

    if (isAnotherChat(lastMessages, messages)) {
      setChatNumber(chatNumber + 1)
    }
  }

  // Another chat opens at its own newest message, not where this one was read.
  return <OneChatList key={chatNumber} {...props} />
}

function isAnotherChat(
  lastMessages: readonly PlacedMessage[],
  messages: readonly PlacedMessage[],
) {
  const messageIds = new Set(
    messages.map(function readId({ id }) {
      return id
    }),
  )
  const hasSharedMessage = lastMessages.some(function isStillThere({ id }) {
    return messageIds.has(id)
  })

  return lastMessages.length > 0 && hasSharedMessage == false
}

function OneChatList<Message extends PlacedMessage>({
  messages,
  renderMessage,
  header,
  footer,
  onReachOldest,
  itemStyle,
  style,
}: MessageScrollerListProps<Message>) {
  const looks = useLooks(describeLooks)
  const { listControlsRef, rememberMeasure } = useScrollerShare()
  const listMeasureRef = useRef(EMPTY_LIST_MEASURE)
  const [rowPlaces] = useState(createRowPlaces)

  const newestFirst = useMemo(
    function listNewestFirst() {
      const lines = messages.map(
        function describeLine(message): ScrollerListLine<Message> {
          return { kind: 'message', key: message.id, message }
        },
      )

      return lines.reverse()
    },
    [messages],
  )

  const {
    list,
    room,
    keptPlace,
    goToMessage,
    goToNewest,
    rememberRow,
    followContent,
    measureRoom,
    followScroll,
    followDrag,
    followKeys,
  } = useConversationPlace({
    messages,
    lines: newestFirst,
    isShown: messages.length > 0,
  })

  useImperativeHandle(listControlsRef, function describeControls() {
    return {
      goToMessage,
      goToNewest,
      goToOldest() {
        const oldestMessage = messages[0]

        if (oldestMessage != null) {
          goToMessage(oldestMessage.id)
        }
      },
    }
  })

  // The list counts from the newest message up, and the buttons from the oldest
  // one down.
  function rememberListMeasure(change: Partial<ListMeasure>) {
    const measure = { ...listMeasureRef.current, ...change }
    const { scrolledUp, viewportHeight, innerHeight } = measure

    listMeasureRef.current = measure
    rememberMeasure({
      offsetY: innerHeight - viewportHeight - scrolledUp,
      viewportHeight,
      innerHeight,
    })
  }

  function handleScroll(scrollEvent: NativeSyntheticEvent<NativeScrollEvent>) {
    const { contentOffset } = scrollEvent.nativeEvent

    followScroll(scrollEvent)
    rememberListMeasure({ scrolledUp: contentOffset.y })
  }

  function handleContentSize(_innerWidth: number, innerHeight: number) {
    followContent()
    rememberListMeasure({ innerHeight })
  }

  function handleLayout(layoutEvent: LayoutChangeEvent) {
    const { height } = layoutEvent.nativeEvent.layout

    measureRoom(layoutEvent)
    rememberListMeasure({ viewportHeight: height })
  }

  function showLine({ item: line }: { item: ScrollerListLine<Message> }) {
    const hasOlderAbove = line.message != messages[0]

    return (
      <View
        ref={function remember(row) {
          rememberRow(line.key, row)
        }}
        style={hasOlderAbove && looks.listRowBelow}
        onLayout={function rememberRowHeight({ nativeEvent }) {
          rowPlaces.rememberRowHeight(line.key, nativeEvent.layout.height)
        }}
      >
        <DrawnMessage
          message={line.message}
          renderMessage={renderMessage}
          style={itemStyle}
        />
      </View>
    )
  }

  function readRowPlace(_lines: unknown, index: number) {
    return rowPlaces.readPlace(newestFirst, index)
  }

  function rememberFooterHeight({ nativeEvent }: LayoutChangeEvent) {
    rowPlaces.rememberHeightBefore(nativeEvent.layout.height)
  }

  // React Native's types leave out the keys of a browser.
  const keyWatcher = { onKeyDown: followKeys }
  // An app often writes isTyping && <TypingDots />, which can be false.
  const hasHeader = header != null && header != false
  const hasFooter = footer != null && footer != false

  return (
    <View style={[looks.viewport, IS_WEB && looks.ringRoom, style]}>
      {/* The room is as high as the list, whatever space the style leaves. */}
      <View ref={room} style={looks.listRoom}>
        <FlatList
          {...keyWatcher}
          contentContainerStyle={looks.listColumn}
          data={newestFirst}
          getItemLayout={readRowPlace}
          initialNumToRender={MESSAGES_AT_FIRST}
          inverted={true}
          keyboardShouldPersistTaps="handled"
          keyExtractor={readLineKey}
          // Upside down, the head of the list is under the newest message.
          ListFooterComponent={
            <View style={hasHeader && looks.listHeader}>{header}</View>
          }
          ListHeaderComponent={
            <View
              style={hasFooter && looks.listFooter}
              onLayout={rememberFooterHeight}
            >
              {footer}
            </View>
          }
          maintainVisibleContentPosition={keptPlace}
          ref={list}
          renderItem={showLine}
          renderScrollComponent={pickReadingOrderScroll()}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          style={LIST_ROOM}
          windowSize={SCREENS_DRAWN}
          onContentSizeChange={handleContentSize}
          onEndReached={onReachOldest}
          onLayout={handleLayout}
          onScroll={handleScroll}
          onScrollBeginDrag={followDrag}
        />
      </View>
    </View>
  )
}

// While one message is written word by word, the others are not drawn again.
function DrawnMessage<Message extends PlacedMessage>({
  message,
  renderMessage,
  style,
}: DrawnMessageProps<Message>) {
  return useMemo(
    function drawMessage() {
      return <View style={style}>{renderMessage(message)}</View>
    },
    [message, renderMessage, style],
  )
}

export function MessageScrollerButton({
  label,
  children,
  direction = 'end',
  onPress,
  words: passedWords,
  style,
}: MessageScrollerButtonProps) {
  const looks = useLooks(describeLooks)
  const controls = useMessageScroller()
  const visibility = useMessageScrollerVisibility()
  const words = useWords('messageScroller', englishWords, passedWords)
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

function readLineKey({ key }: { key: string }) {
  return key
}

const MESSAGES_AT_FIRST = 20

// The one in sight, and three above and below it.
const SCREENS_DRAWN = 7

const EMPTY_LIST_MEASURE: ListMeasure = {
  scrolledUp: 0,
  viewportHeight: 0,
  innerHeight: 0,
}

const IS_WEB = Platform.OS == 'web'

// The list keeps the place in a browser by itself, so the browser must not. The
// ring of the focus stands right around the list, where no message covers it.
const LIST_ROOM = { flex: 1, overflowAnchor: 'none', outlineOffset: 0 }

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
    // The frame cuts off what is outside, so the ring needs this room in it.
    ringRoom: {
      padding: 2,
    },
    listRoom: {
      flex: 1,
      minHeight: 0,
    },
    // A short chat stands at the top. The list is upside down, so that is its end.
    listColumn: {
      flexGrow: 1,
      justifyContent: 'flex-end',
    },
    listRowBelow: {
      paddingTop: design.dialogGap,
    },
    listHeader: {
      paddingBottom: design.dialogGap,
    },
    listFooter: {
      paddingTop: design.dialogGap,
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

  const isAtStart = measure.offsetY <= EDGE_SLOP

  return isAtStart
}

function readIsEndVisible(measure: ScrollerMeasure): boolean {
  if (readIsMeasured(measure) == false) {
    return true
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

prepareLooks(describeLooks)
