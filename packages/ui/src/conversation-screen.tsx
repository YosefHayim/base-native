import { useEffect, useMemo, useRef, useState } from 'react'
import {
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Announcement } from './announcement'
import {
  Avatar,
  type AvatarDrawingFamily,
  AvatarImage,
  type Presence,
} from './avatar'
import { type ChatFile, ChatInput, type ChatInputInstance } from './chat-input'
import {
  type ConversationLine,
  type ConversationMessage,
  listConversationLines,
} from './conversation-lines'
import {
  ConversationMessageRow,
  type MessageActions,
  readAuthorName,
} from './conversation-screen-message'
import {
  type ConversationWords,
  englishConversationWords,
} from './conversation-screen-words'
import { Entrance, type EntrancePreset } from './entrance'
import { Icon, type IconName } from './icon'
import { CloseMark, EllipsisMark } from './marks'
import { ScreenButton } from './screen-button'
import type { ScreenInsets } from './screen-frame'
import { Skeleton } from './skeleton'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useConversationPlace } from './use-conversation-place'
import { useRightToLeft } from './use-right-to-left'
import { type ScreenAnswer, useScreenSend } from './use-screen-send'

export type { ChatFile } from './chat-input'
export type { ConversationMessage } from './conversation-lines'
export type { ConversationWords } from './conversation-screen-words'

export type ConversationStatus = 'ready' | 'loading' | 'offline' | 'failed'

export interface ConversationPerson {
  // The person, or the name of the group.
  name: string
  // Under the name, such as Online or 4 people.
  line?: string | undefined
  photo?: string | undefined
  presence?: Presence | undefined
}

export interface WrittenMessage {
  text: string
  // The id of the message this one answers.
  answerTo: string | undefined
}

interface ConversationScreenProps {
  person: ConversationPerson
  // The oldest first.
  messages: readonly ConversationMessage[]
  status?: ConversationStatus
  // Shows who wrote each message.
  group?: boolean
  // The conversation opens here, under a line that counts what is new.
  firstUnreadId?: string | undefined
  typingNames?: readonly string[]
  defaultDraft?: string
  onDraftChange?: ((draft: string) => void) | undefined
  onSend: (written: WrittenMessage) => void
  onResend?: ((messageId: string) => void) | undefined
  onCopy?: ((message: ConversationMessage) => void) | undefined
  // Shows the button over the oldest message.
  onLoadEarlier?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  files?: readonly ChatFile[]
  onAttach?: (() => void) | undefined
  onRemoveFile?: ((fileId: string) => void) | undefined
  onOpenPerson?: (() => void) | undefined
  onCall?: (() => void) | undefined
  onVideoCall?: (() => void) | undefined
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  onBack?: (() => void) | undefined
  words?: Partial<ConversationWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }
const NO_NAMES: readonly string[] = []
const NO_FILES: readonly ChatFile[] = []
const POINT_MILLISECONDS = 1400
const FIRST_DRAWN_LINES = 20
// A phone holds what is being read in place when a message comes in below.
const KEPT_PLACE = { minIndexForVisible: 0 }
// Some browsers hold the place too, and then it would move twice.
const LIST_ROOM = { flex: 1, overflowAnchor: 'none' }

export function ConversationScreen({
  person,
  messages,
  status = 'ready',
  group: isGroup = false,
  firstUnreadId,
  typingNames = NO_NAMES,
  defaultDraft = '',
  onDraftChange,
  onSend,
  onResend,
  onCopy,
  onLoadEarlier,
  files = NO_FILES,
  onAttach,
  onRemoveFile,
  onOpenPerson,
  onCall,
  onVideoCall,
  onRetry,
  onBack,
  words: ownWords,
  insets = NO_INSETS,
  style,
}: ConversationScreenProps) {
  const looks = useLooks(describeLooks)
  const words = { ...englishConversationWords, ...ownWords }
  const lines = useMemo(
    function listNewestFirst() {
      return listConversationLines(messages, firstUnreadId).reverse()
    },
    [messages, firstUnreadId],
  )
  const {
    list,
    room,
    isPlaced,
    isAtNewest,
    missedCount,
    goToNewest,
    goToMessage,
    comeCloser,
    rememberRow,
    followContent,
    measureRoom,
    followScroll,
    followKeys,
  } = useConversationPlace({ messages, lines })
  const input = useRef<ChatInputInstance>(null)
  const { send, isSending, problem } = useScreenSend(words.stillFailed)

  const [draft, setDraft] = useState(defaultDraft)
  const [chosenId, setChosenId] = useState<string | null>(null)
  const [pointedId, setPointedId] = useState<string | null>(null)
  const [answered, setAnswered] = useState<ConversationMessage | null>(null)
  // Only what comes in later moves into place.
  const [firstIds] = useState(function rememberFirstIds() {
    return new Set(messages.map(readId))
  })

  useEffect(
    function stopPointing() {
      if (pointedId == null) {
        return
      }

      const stopping = setTimeout(function forgetPointed() {
        setPointedId(null)
      }, POINT_MILLISECONDS)

      return function keepPointing() {
        clearTimeout(stopping)
      }
    },
    [pointedId],
  )

  function changeDraft(nextDraft: string) {
    setDraft(nextDraft)
    onDraftChange?.(nextDraft)
  }

  function sendMessage(text: string) {
    onSend({ text, answerTo: answered?.id })
    setAnswered(null)
    setChosenId(null)
  }

  const actions: MessageActions = {
    onResend,
    onChoose: function toggleChosen(messageId) {
      if (messageId == chosenId) {
        setChosenId(null)
        return
      }

      setChosenId(messageId)
    },
    onAnswer: function startAnswer(message) {
      setAnswered(message)
      setChosenId(null)
      input.current?.focus()
    },
    onGoTo: function goToAnswered(messageId) {
      goToMessage(messageId)
      setPointedId(messageId)
    },
    onCopy:
      onCopy &&
      function copyMessage(message) {
        onCopy(message)
        setChosenId(null)
      },
  }

  const newestMessage = messages.at(-1)
  const isTyping = typingNames.length > 0
  const isReadable = status == 'ready' || status == 'offline'
  let spokenNews = ''

  if (isTyping) {
    spokenNews = words.typing(typingNames)
  } else if (newestMessage != null && firstIds.has(newestMessage.id) == false) {
    spokenNews = words.newestSays(
      readAuthorName(newestMessage, person.name, words),
      newestMessage.text,
    )
  }

  function showLine({ item: line }: { item: ConversationLine }) {
    if (line.kind == 'day') {
      return (
        <Text accessibilityRole="header" style={looks.day}>
          {line.day}
        </Text>
      )
    }

    if (line.kind == 'unread') {
      return (
        <View style={looks.unread}>
          <View style={looks.unreadRule} />
          <Text style={looks.unreadWords}>{words.newMessages(line.count)}</Text>
          <View style={looks.unreadRule} />
        </View>
      )
    }

    const { message } = line
    let answeredMessage: ConversationMessage | undefined

    if (message.answerTo != null) {
      answeredMessage = messages.find(function isAnswered({ id }) {
        return id == message.answerTo
      })
    }

    return (
      <ConversationMessageRow
        actions={actions}
        answered={answeredMessage}
        entrance={pickEntrance(firstIds.has(message.id))}
        isChosen={chosenId == message.id}
        isGroup={isGroup}
        isPointedAt={pointedId == message.id}
        line={line}
        personName={person.name}
        words={words}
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
        {showLine({ item: line })}
      </View>
    )
  }

  // React Native's types leave out the keys of a browser.
  const keyWatcher = { onKeyDown: followKeys }

  const typingSign = <View>{isTyping && <TypingSign />}</View>
  const earlierButton = (
    <View>
      {onLoadEarlier != null && (
        <ScreenButton
          isWaiting={isSending}
          label={words.earlier}
          variant="quiet"
          onPress={function loadEarlier() {
            send(onLoadEarlier)
          }}
        />
      )}
    </View>
  )

  return (
    <KeyboardAvoidingView
      behavior="padding"
      // The keyboard covers the home line, so its room isn't kept twice.
      keyboardVerticalOffset={-insets.bottom}
      style={[looks.screen, { paddingTop: insets.top }, style]}
    >
      <ConversationBar
        isGroup={isGroup}
        isOffline={status == 'offline'}
        person={person}
        typingNames={typingNames}
        words={words}
        onBack={onBack}
        onCall={onCall}
        onOpenPerson={onOpenPerson}
        onVideoCall={onVideoCall}
      />

      {status == 'loading' && <LoadingMessages label={words.loading} />}

      {status == 'failed' && (
        <View style={looks.note}>
          <Text accessibilityRole="header" style={looks.noteTitle}>
            {words.failedTitle}
          </Text>
          <Text style={looks.noteLine}>{words.failedLine}</Text>
          {onRetry != null && (
            <ScreenButton
              isWaiting={isSending}
              label={words.retry}
              variant="outline"
              onPress={function retry() {
                send(onRetry)
              }}
            />
          )}
          {problem != null && (
            <Text role="alert" style={looks.problem}>
              {problem.message}
            </Text>
          )}
        </View>
      )}

      {isReadable && messages.length == 0 && (
        <View style={looks.note}>
          <Avatar entrance="none" name={person.name} size="xl">
            {person.photo != null && <AvatarImage src={person.photo} />}
          </Avatar>
          <Text accessibilityRole="header" style={looks.noteTitle}>
            {words.emptyTitle(person.name)}
          </Text>
          <Text style={looks.noteLine}>{words.emptyLine}</Text>
        </View>
      )}

      {isReadable && messages.length > 0 && (
        <View ref={room} style={looks.room}>
          <FlatList
            contentContainerStyle={looks.content}
            data={lines}
            initialNumToRender={FIRST_DRAWN_LINES}
            inverted={true}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            keyExtractor={readKey}
            maintainVisibleContentPosition={KEPT_PLACE}
            ref={list}
            renderItem={showMeasuredLine}
            scrollEventThrottle={16}
            style={[LIST_ROOM, isPlaced == false && looks.unplaced]}
            // Upside down, the head of the list is right over the field.
            ListFooterComponent={earlierButton}
            ListHeaderComponent={typingSign}
            onContentSizeChange={followContent}
            onLayout={measureRoom}
            onScroll={followScroll}
            onScrollToIndexFailed={comeCloser}
            {...keyWatcher}
          />

          {isAtNewest == false && newestMessage != null && (
            <NewestButton
              missedCount={missedCount}
              newestWords={words.newestSays(
                readAuthorName(newestMessage, person.name, words),
                newestMessage.text,
              )}
              words={words}
              onPress={goToNewest}
            />
          )}
        </View>
      )}

      <Announcement words={spokenNews} />

      <View style={[looks.footer, { paddingBottom: insets.bottom + 8 }]}>
        {status == 'offline' && <OfflineLine words={words.offline} />}

        {answered != null && (
          <AnswerBar
            message={answered}
            title={describeAnswer(answered, person.name, words)}
            words={words}
            onClose={function stopAnswer() {
              setAnswered(null)
            }}
          />
        )}

        <ChatInput
          attachLabel={words.attach}
          entrance="none"
          files={files}
          label={words.message}
          placeholder={words.message}
          ref={input}
          removeLabel={words.removeFile}
          sendLabel={words.send}
          value={draft}
          onChangeText={changeDraft}
          onSend={sendMessage}
          {...(onAttach != null && { onAttach })}
          {...(onRemoveFile != null && { onRemove: onRemoveFile })}
        />
      </View>
    </KeyboardAvoidingView>
  )
}

interface ConversationBarProps {
  person: ConversationPerson
  isGroup: boolean
  isOffline: boolean
  typingNames: readonly string[]
  words: ConversationWords
  onBack: (() => void) | undefined
  onOpenPerson: (() => void) | undefined
  onCall: (() => void) | undefined
  onVideoCall: (() => void) | undefined
}

function ConversationBar({
  person,
  isGroup,
  isOffline,
  typingNames,
  words,
  onBack,
  onOpenPerson,
  onCall,
  onVideoCall,
}: ConversationBarProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useRightToLeft()
  const { name, photo } = person
  let { line, presence } = person
  let drawing: AvatarDrawingFamily = 'characters'
  let backArrow: IconName = 'chevron-left'

  if (typingNames.length > 0) {
    line = words.typing(typingNames)
  }

  // Nobody knows who is online without a connection.
  if (isOffline && presence != null) {
    line = undefined
    presence = undefined
  }

  if (isGroup) {
    drawing = 'forms'
  }

  if (isRightToLeft) {
    backArrow = 'chevron-right'
  }

  return (
    <View style={looks.bar}>
      {onBack != null && (
        <BarButton icon={backArrow} label={words.back} onPress={onBack} />
      )}

      <Pressable
        accessibilityRole="button"
        disabled={onOpenPerson == null}
        style={looks.person}
        onPress={onOpenPerson}
      >
        <View aria-hidden={true}>
          <Avatar
            blinks={false}
            drawing={drawing}
            entrance="none"
            name={name}
            size="lg"
            {...(presence != null && { presence })}
          >
            {photo != null && <AvatarImage src={photo} />}
          </Avatar>
        </View>
        <View style={looks.personWords}>
          <Text numberOfLines={1} style={looks.personName}>
            {name}
          </Text>
          {line != null && (
            <Text numberOfLines={1} style={looks.personLine}>
              {line}
            </Text>
          )}
        </View>
      </Pressable>

      {onCall != null && (
        <BarButton icon="phone" label={words.call} onPress={onCall} />
      )}
      {onVideoCall != null && (
        <BarButton icon="video" label={words.videoCall} onPress={onVideoCall} />
      )}
    </View>
  )
}

interface BarButtonProps {
  icon: IconName
  label: string
  onPress: () => void
}

function BarButton({ icon, label, onPress }: BarButtonProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={looks.barButton}
      onPress={onPress}
    >
      <Icon color={theme.foreground} height={24} name={icon} width={24} />
    </Pressable>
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
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const hasNews = missedCount > 0
  let label = words.toNewest

  if (hasNews) {
    label = `${words.newMessages(missedCount)}. ${newestWords}`
  }

  return (
    <View pointerEvents="box-none" style={looks.newestPlace}>
      <Entrance key={String(hasNews)} preset="rise">
        <Pressable
          accessibilityLabel={label}
          accessibilityRole="button"
          style={[looks.newest, hasNews && looks.newestWithWords]}
          onPress={onPress}
        >
          {hasNews && (
            <Text numberOfLines={1} style={looks.newestWords}>
              {newestWords}
            </Text>
          )}
          {missedCount > 1 && (
            <View style={looks.newestCount}>
              <Text style={looks.newestCountText}>{missedCount}</Text>
            </View>
          )}
          <Icon
            color={theme.foreground}
            height={20}
            name="arrow-down"
            width={20}
          />
        </Pressable>
      </Entrance>
    </View>
  )
}

interface AnswerBarProps {
  message: ConversationMessage
  title: string
  words: ConversationWords
  onClose: () => void
}

function AnswerBar({ message, title, words, onClose }: AnswerBarProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()

  return (
    <Entrance preset="rise">
      <View style={looks.answer}>
        <View style={looks.answerLine} />
        <View style={looks.answerWords}>
          <Text numberOfLines={1} style={looks.answerTitle}>
            {title}
          </Text>
          <Text numberOfLines={1} style={looks.answerText}>
            {message.text}
          </Text>
        </View>
        <Pressable
          accessibilityLabel={words.stopAnswer}
          accessibilityRole="button"
          style={looks.barButton}
          onPress={onClose}
        >
          <CloseMark color={theme.mutedForeground} />
        </Pressable>
      </View>
    </Entrance>
  )
}

interface OfflineLineProps {
  words: string
}

function OfflineLine({ words }: OfflineLineProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()

  return (
    <View style={looks.offline}>
      <Icon color={theme.mutedForeground} height={16} name="cloud" width={16} />
      <Text style={looks.offlineWords}>{words}</Text>
    </View>
  )
}

function TypingSign() {
  const looks = useLooks(describeLooks)
  const theme = useTheme()

  return (
    <Entrance preset="fade">
      <View aria-hidden={true} style={looks.typing}>
        <EllipsisMark color={theme.mutedForeground} size={22} />
      </View>
    </Entrance>
  )
}

interface LoadingMessagesProps {
  label: string
}

function LoadingMessages({ label }: LoadingMessagesProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessible={true}
      aria-busy={true}
      aria-label={label}
      role="status"
      style={looks.loading}
    >
      {LOADING_BUBBLES.map(function showBubble({ width, isMine }) {
        return (
          <View key={width} style={isMine && looks.loadingMine}>
            <Skeleton
              entrance="none"
              style={[looks.loadingBubble, { width }]}
            />
          </View>
        )
      })}
    </View>
  )
}

function describeAnswer(
  message: ConversationMessage,
  personName: string,
  words: ConversationWords,
) {
  if (message.mine) {
    return words.answerToSelf
  }

  return words.answerTo(readAuthorName(message, personName, words))
}

function pickEntrance(wasThereFromTheStart: boolean): EntrancePreset {
  if (wasThereFromTheStart) {
    return 'none'
  }

  return 'rise'
}

function readId(message: ConversationMessage) {
  return message.id
}

function readKey(line: ConversationLine) {
  return line.key
}

const TOUCH_SIDE = 44
const LOADING_BUBBLES = [
  { width: 212, isMine: false },
  { width: 148, isMine: false },
  { width: 236, isMine: true },
  { width: 176, isMine: false },
  { width: 120, isMine: true },
]

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    screen: {
      flex: 1,
      minHeight: 0,
      backgroundColor: theme.background,
    },
    bar: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: theme.border,
    },
    barButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    person: {
      flex: 1,
      minWidth: 0,
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 4,
    },
    personWords: {
      flexShrink: 1,
      minWidth: 0,
    },
    personName: {
      color: theme.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 21,
    },
    personLine: {
      color: theme.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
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
      color: theme.mutedForeground,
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
      backgroundColor: theme.border,
    },
    unreadWords: {
      color: theme.primaryInk,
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
      backgroundColor: theme.secondary,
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
      borderColor: theme.border,
      borderRadius: TOUCH_SIDE / 2,
      backgroundColor: theme.background,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 6,
          blurRadius: 18,
          spreadDistance: -4,
          color: theme.scrim,
        },
      ],
    },
    newestWithWords: {
      paddingHorizontal: 16,
    },
    newestWords: {
      flexShrink: 1,
      color: theme.foreground,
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
      backgroundColor: theme.primary,
    },
    newestCountText: {
      color: theme.primaryForeground,
      fontSize: 12,
      fontWeight: '700',
      lineHeight: 16,
    },
    footer: {
      gap: 8,
      paddingTop: 8,
      paddingHorizontal: 12,
    },
    offline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 8,
    },
    offlineWords: {
      flex: 1,
      color: theme.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    answer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingStart: 8,
    },
    answerLine: {
      width: 3,
      alignSelf: 'stretch',
      borderRadius: 2,
      backgroundColor: theme.primary,
    },
    answerWords: {
      flex: 1,
      minWidth: 0,
    },
    answerTitle: {
      color: theme.foreground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 19,
    },
    answerText: {
      color: theme.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    note: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingHorizontal: 40,
    },
    noteTitle: {
      paddingTop: 8,
      color: theme.foreground,
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 26,
      textAlign: 'center',
    },
    noteLine: {
      paddingBottom: 8,
      color: theme.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
      textAlign: 'center',
    },
    problem: {
      color: theme.destructive,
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

  return looks
}

prepareLooks(describeLooks)
