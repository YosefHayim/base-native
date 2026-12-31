// How the list of a message scroller works, for chats of any length.
import {
  type ReactNode,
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
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { useConversationPlace } from '../hooks/use-conversation-place'
import type { PlacedMessage } from '../screens/conversation-lines'
import { pickReadingOrderScroll } from '../screens/reading-order-scroll'
import { createRowPlaces } from './message-row-places'
import { useScrollerShare } from './message-scroller-parts'

export interface MessageScrollerListProps<Message extends PlacedMessage> {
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

interface MessageScrollerListBoxProps<Message extends PlacedMessage>
  extends MessageScrollerListProps<Message> {
  // The room over each message and over the footer.
  gapStyle: StyleProp<ViewStyle>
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

export function MessageScrollerListBox<Message extends PlacedMessage>(
  props: MessageScrollerListBoxProps<Message>,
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
  gapStyle,
}: MessageScrollerListBoxProps<Message>) {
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
    return (
      <View
        ref={function remember(row) {
          rememberRow(line.key, row)
        }}
        // The oldest message has the gap too. Getting it only once older ones
        // load above would move the messages somebody is reading.
        style={gapStyle}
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
  const hasFooter = footer != null && footer != false

  return (
    <View style={[IS_WEB && styles.ringRoom, style]}>
      {/* The room is as high as the list, whatever space the style leaves. */}
      <View ref={room} style={styles.listRoom}>
        <FlatList
          {...keyWatcher}
          contentContainerStyle={styles.listColumn}
          data={newestFirst}
          getItemLayout={readRowPlace}
          initialNumToRender={MESSAGES_AT_FIRST}
          inverted={true}
          keyboardShouldPersistTaps="handled"
          keyExtractor={readLineKey}
          // Upside down, the head of the list is under the newest message.
          ListFooterComponent={<View>{header}</View>}
          ListHeaderComponent={
            <View style={hasFooter && gapStyle} onLayout={rememberFooterHeight}>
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

function readLineKey({ key }: { key: string }) {
  return key
}

const styles = StyleSheet.create({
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
})
