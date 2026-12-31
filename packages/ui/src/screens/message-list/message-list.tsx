import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import { Skeleton } from '../../feedback/skeleton/skeleton'
import { ArrowDownIcon } from '../../icons/single/arrow-down-glyph'
import { EllipsisIcon } from '../../icons/single/ellipsis-glyph'
import { Entrance } from '../../motion/entrance/entrance'
import { Avatar, AvatarImage } from '../../people/avatar/avatar'
import { Text } from '../../words-and-labels/text/text'
import type { ConversationLine } from '../conversation-lines'
import { ConversationMessageRow } from '../conversation-screen/message'
import type { ConversationWords } from '../conversation-screen/words'
import { pickReadingOrderScroll } from '../reading-order-scroll'
import { ScreenButton } from '../screen-button'
import { ScreenMoment } from '../screen-moment'
import { type MessageListProps, useMessageList } from './parts'

const FIRST_DRAWN_LINES = 20
// Some browsers hold the place too, and then it would move twice.
const LIST_ROOM = { flex: 1, overflowAnchor: 'none' }

// The messages with their days, and what shows while there are none.
export function MessageList(settings: MessageListProps) {
  const styles = useStyles(createStyles)
  const { place, ...messageList } = useMessageList(settings)
  const {
    list,
    room,
    isPlaced,
    isAtNewest,
    keptPlace,
    missedCount,
    goToNewest,
    comeCloser,
    rememberRow,
    followContent,
    measureRoom,
    followScroll,
    followDrag,
    followKeys,
  } = place
  const { words, newestMessage } = messageList
  const { person } = settings

  function showLine(line: ConversationLine) {
    if (line.kind == 'day') {
      return (
        <Text accessibilityRole="header" style={styles.day}>
          {line.day}
        </Text>
      )
    }

    if (line.kind == 'unread') {
      return (
        <View style={styles.unread}>
          <View style={styles.unreadRule} />
          <Text style={styles.unreadWords}>
            {words.newMessages(line.count)}
          </Text>
          <View style={styles.unreadRule} />
        </View>
      )
    }

    return (
      <ConversationMessageRow
        {...messageList.readRow(line.message)}
        line={line}
      />
    )
  }

  function showMeasuredLine({ item: line }: { item: ConversationLine }) {
    return (
      <View
        ref={function remember(row) {
          rememberRow(line.key, row)
        }}
      >
        {showLine(line)}
      </View>
    )
  }

  // React Native's types leave out the keys of a browser.
  const keyWatcher = { onKeyDown: followKeys }

  const typingSign = <View>{messageList.isTyping && <TypingSign />}</View>

  const earlier = (
    <View>
      {messageList.earlierProblem != null && (
        <Text role="alert" style={styles.earlierProblem}>
          {messageList.earlierProblem.message}
        </Text>
      )}
      {messageList.earlierButton != null && (
        <ScreenButton {...messageList.earlierButton} variant="quiet" />
      )}
    </View>
  )

  return (
    <View style={[styles.messages, settings.style]}>
      {messageList.status == 'loading' && (
        <LoadingMessages label={words.loadingMessages} />
      )}

      {messageList.status == 'failed' && (
        <ScrollView
          contentContainerStyle={styles.note}
          keyboardShouldPersistTaps="handled"
          style={styles.noteRoom}
        >
          <ScreenMoment
            line={words.failedLine}
            size="small"
            title={words.failedTitle}
          >
            <View style={styles.noteActions}>
              {messageList.retryButton != null && (
                <ScreenButton {...messageList.retryButton} variant="outline" />
              )}
              {messageList.retryProblem != null && (
                <Text role="alert" style={styles.problem}>
                  {messageList.retryProblem.message}
                </Text>
              )}
            </View>
          </ScreenMoment>
        </ScrollView>
      )}

      {messageList.isReadable && settings.messages.length == 0 && (
        <ScrollView
          contentContainerStyle={styles.note}
          keyboardShouldPersistTaps="handled"
          style={styles.noteRoom}
        >
          <ScreenMoment
            line={words.emptyLine}
            picture={
              <Avatar
                entrance="none"
                name={person.name}
                person={person.person}
                size="xl"
              >
                {person.photo != null && <AvatarImage src={person.photo} />}
              </Avatar>
            }
            size="small"
            title={words.emptyTitle(person.name)}
          />
        </ScrollView>
      )}

      {messageList.isShown && (
        <View ref={room} style={styles.room}>
          <FlatList
            contentContainerStyle={styles.content}
            data={messageList.lines}
            initialNumToRender={FIRST_DRAWN_LINES}
            inverted={true}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            keyExtractor={readKey}
            maintainVisibleContentPosition={keptPlace}
            ref={list}
            renderItem={showMeasuredLine}
            renderScrollComponent={pickReadingOrderScroll()}
            scrollEventThrottle={16}
            style={[LIST_ROOM, isPlaced == false && styles.unplaced]}
            // Upside down, the head of the list is right over the field.
            ListFooterComponent={earlier}
            ListHeaderComponent={typingSign}
            onContentSizeChange={followContent}
            onLayout={measureRoom}
            onScroll={followScroll}
            onScrollBeginDrag={followDrag}
            onScrollToIndexFailed={comeCloser}
            {...keyWatcher}
          />

          {isAtNewest == false && newestMessage != null && (
            <NewestButton
              missedCount={missedCount}
              newestWords={messageList.newestWords}
              words={words}
              onPress={goToNewest}
            />
          )}
        </View>
      )}

      <Announcement words={messageList.spokenTyping} />
      <Announcement words={messageList.spokenNews} />
    </View>
  )
}

interface NewestButtonProps {
  missedCount: number
  newestWords: string
  words: ConversationWords
  onPress: () => void
}

// Reading older messages, people wonder whether the new one is worth going
// back for. So the button says what it is.
function NewestButton({
  missedCount,
  newestWords,
  words,
  onPress,
}: NewestButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const hasNews = missedCount > 0
  let label = words.toNewest

  if (hasNews) {
    label = `${words.newMessages(missedCount)}. ${newestWords}`
  }

  return (
    <View pointerEvents="box-none" style={styles.newestPlace}>
      <Entrance key={String(hasNews)} preset="rise">
        <Pressable
          accessibilityLabel={label}
          accessibilityRole="button"
          style={[styles.newest, hasNews && styles.newestWithWords]}
          onPress={onPress}
        >
          {hasNews && (
            <Text numberOfLines={1} style={styles.newestWords}>
              {newestWords}
            </Text>
          )}
          {missedCount > 1 && (
            <View style={styles.newestCount}>
              <Text style={styles.newestCountText}>{missedCount}</Text>
            </View>
          )}
          <ArrowDownIcon color={design.foreground} height={20} width={20} />
        </Pressable>
      </Entrance>
    </View>
  )
}

function TypingSign() {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Entrance preset="fade">
      <View aria-hidden={true} style={styles.typing}>
        <EllipsisIcon color={design.mutedForeground} width={22} />
      </View>
    </Entrance>
  )
}

const LOADING_BUBBLES = [
  { width: 212, isMine: false },
  { width: 148, isMine: false },
  { width: 236, isMine: true },
  { width: 176, isMine: false },
  { width: 120, isMine: true },
]

function LoadingMessages({ label }: { label: string }) {
  const styles = useStyles(createStyles)

  return (
    <View
      accessible={true}
      aria-busy={true}
      aria-label={label}
      role="status"
      style={styles.loading}
    >
      {LOADING_BUBBLES.map(function showBubble({ width, isMine }) {
        return (
          <View key={width} style={isMine && styles.loadingMine}>
            <Skeleton
              entrance="none"
              style={[styles.loadingBubble, { width }]}
            />
          </View>
        )
      })}
    </View>
  )
}

function readKey(line: ConversationLine) {
  return line.key
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    messages: {
      flex: 1,
      minHeight: 0,
    },
    room: {
      flex: 1,
      minHeight: 0,
    },
    unplaced: {
      opacity: 0,
    },
    // The list is upside down, so its top is right over the field. There a
    // short conversation starts too.
    content: {
      paddingTop: 14,
      paddingBottom: 12,
    },
    day: {
      paddingTop: 20,
      paddingBottom: 4,
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
      textAlign: 'center',
    },
    unread: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingTop: 18,
      paddingBottom: 4,
      paddingHorizontal: 16,
    },
    unreadRule: {
      flex: 1,
      height: 1,
      backgroundColor: design.border,
    },
    unreadWords: {
      color: design.primaryInk,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 18,
    },
    typing: {
      alignSelf: 'flex-start',
      marginTop: 12,
      marginHorizontal: 16,
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 20,
      borderBottomStartRadius: 6,
      backgroundColor: design.secondary,
    },
    newestPlace: {
      position: 'absolute',
      start: 16,
      end: 16,
      bottom: 12,
      alignItems: 'center',
    },
    newest: {
      minWidth: TOUCH_SIDE,
      maxWidth: 300,
      height: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: TOUCH_SIDE / 2,
      backgroundColor: design.background,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 6,
          blurRadius: 18,
          spreadDistance: -4,
          color: design.scrim,
        },
      ],
    },
    newestWithWords: {
      paddingHorizontal: 16,
    },
    newestWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 19,
    },
    newestCount: {
      minWidth: 20,
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 6,
      borderRadius: 10,
      backgroundColor: design.primary,
    },
    newestCountText: {
      color: design.primaryForeground,
      fontSize: 12,
      fontWeight: '700',
      lineHeight: 16,
    },
    noteRoom: {
      flex: 1,
    },
    note: {
      flexGrow: 1,
      paddingVertical: 12,
      paddingHorizontal: 24,
    },
    noteActions: {
      alignItems: 'center',
      gap: 10,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
    earlierProblem: {
      paddingTop: 12,
      paddingHorizontal: 24,
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
    loading: {
      flex: 1,
      justifyContent: 'flex-end',
      gap: 10,
      paddingBottom: 14,
      paddingHorizontal: 16,
    },
    loadingMine: {
      alignItems: 'flex-end',
    },
    loadingBubble: {
      maxWidth: '82%',
      height: 42,
      borderRadius: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
