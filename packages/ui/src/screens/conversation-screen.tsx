import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { ChatFile, ChatInputInstance } from '../chat/chat-input'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { Skeleton } from '../feedback/skeleton'
import { useConversationPlace } from '../hooks/use-conversation-place'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { ArrowDownIcon } from '../icons/single/arrow-down-glyph'
import { CloseIcon } from '../icons/single/close-glyph'
import { CloudIcon } from '../icons/single/cloud-glyph'
import { EllipsisIcon } from '../icons/single/ellipsis-glyph'
import { FlyingPicture } from '../media/flying-picture'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  Avatar,
  type AvatarDrawingFamily,
  AvatarImage,
  type Presence,
  pickAvatarSize,
} from '../people/avatar'
import type { DrawnPerson } from '../people/people-description'
import { Text } from '../words-and-labels/text'
import {
  type ConversationLine,
  type ConversationMessage,
  listConversationLines,
  readMessageWords,
} from './conversation-lines'
import { DraftField, type ShowFieldActions } from './conversation-screen-draft'
import {
  ConversationMessageRow,
  type MessageActions,
  type MessageTool,
  readAuthorName,
} from './conversation-screen-message'
import {
  type ConversationWords,
  englishConversationWords,
} from './conversation-screen-words'
import { pickReadingOrderScroll } from './reading-order-scroll'
import { ScreenButton } from './screen-button'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenMoment } from './screen-moment'
import { useConversationNews } from './use-conversation-news'
import { useConversationResend } from './use-conversation-resend'

export type { ChatFile } from '../chat/chat-input'
export type { ConversationMessage } from './conversation-lines'
export type { FieldDraft } from './conversation-screen-draft'
export type { MessageTool } from './conversation-screen-message'
export type { ConversationWords } from './conversation-screen-words'

export type ConversationStatus = 'ready' | 'loading' | 'offline' | 'failed'

export interface ConversationPerson {
  // The person, or the name of the group.
  name: string
  // Under the name, such as Online or 4 people.
  line?: string | undefined
  photo?: string | undefined
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
  presence?: Presence | undefined
}

export interface WrittenMessage {
  text: string
  // The id of the message this one answers.
  answerTo: string | undefined
}

interface ConversationScreenProps {
  // Another id starts the screen over, so a draft or an answer for one person
  // is never sent to the next.
  conversationId: string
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
  // More to do with a pressed message, such as reading it aloud.
  listMessageTools?:
    | ((message: ConversationMessage) => readonly MessageTool[])
    | undefined
  // Offers six signs over a pressed message. The same one again takes it back.
  onReact?: ((messageId: string, emoji: string) => void) | undefined
  // Shows the button over the oldest message.
  onLoadEarlier?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  files?: readonly ChatFile[]
  onAttach?: (() => void) | undefined
  onRemoveFile?: ((fileId: string) => void) | undefined
  // Buttons of your own in the field, such as one to dictate.
  showFieldActions?: ShowFieldActions | undefined
  // A line over the field, such as why a file was refused.
  aboveField?: ReactNode
  // Takes the place of the field, such as a recorder. The draft stays.
  insteadOfField?: ReactNode
  // Takes the place of the bar with the name, such as a search.
  insteadOfBar?: ReactNode
  // Brings this message into sight and marks it, such as a found one.
  shownMessageId?: string | undefined
  onOpenPerson?: (() => void) | undefined
  onCall?: (() => void) | undefined
  onVideoCall?: (() => void) | undefined
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  onBack?: (() => void) | undefined
  // Inside of a FlyingPictureRoom, the picture flies from and to other screens
  // that show one with this id.
  flyingPictureId?: string | undefined
  words?: Partial<ConversationWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}
const NO_NAMES: readonly string[] = []
const NO_FILES: readonly ChatFile[] = []
const POINT_MILLISECONDS = 1400
const FIRST_DRAWN_LINES = 20
const UNHEARD_SIGN = '\u200b'
// Some browsers hold the place too, and then it would move twice.
const LIST_ROOM = { flex: 1, overflowAnchor: 'none' }

export function ConversationScreen({
  conversationId,
  ...props
}: ConversationScreenProps) {
  return <OneConversation key={conversationId} {...props} />
}

function OneConversation({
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
  listMessageTools,
  onReact,
  onLoadEarlier,
  files = NO_FILES,
  onAttach,
  onRemoveFile,
  showFieldActions,
  aboveField,
  insteadOfField,
  insteadOfBar,
  shownMessageId,
  onOpenPerson,
  onCall,
  onVideoCall,
  onRetry,
  onBack,
  flyingPictureId,
  words: passedWords,
  insets = NO_INSETS,
  style,
}: Omit<ConversationScreenProps, 'conversationId'>) {
  const styles = useStyles(createStyles)
  const words = useWords(
    'conversationScreen',
    englishConversationWords,
    passedWords,
  )
  const isReadable = status == 'ready' || status == 'offline'
  const isShown = isReadable && messages.length > 0
  const newsIds = useConversationNews(messages, isReadable)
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
    keptPlace,
    missedCount,
    goToNewest,
    goToMessage,
    comeCloser,
    rememberRow,
    followContent,
    measureRoom,
    followScroll,
    followDrag,
    followKeys,
  } = useConversationPlace({ messages, lines, isShown })
  const resend = useConversationResend(messages, onResend)
  const input = useRef<ChatInputInstance>(null)
  const { send, isSending, problem } = useScreenSend(words.stillFailed)
  const earlierLoad = useScreenSend(words.earlierFailed)

  const [chosenId, setChosenId] = useState<string | null>(null)
  const [pointedId, setPointedId] = useState<string | null>(null)
  const [answered, setAnswered] = useState<ConversationMessage | null>(null)

  // The rows keep the same actions, so they are only drawn again when their own
  // message changes. What the actions need is read when somebody presses.
  const latest = useRef({ goToMessage, onCopy, onReact, resend })

  useLayoutEffect(function rememberLatest() {
    latest.current = { goToMessage, onCopy, onReact, resend }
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

  useEffect(
    function goToShown() {
      if (shownMessageId != null) {
        latest.current.goToMessage(shownMessageId)
      }
    },
    [shownMessageId],
  )

  function sendMessage(text: string) {
    onSend({ text, answerTo: answered?.id })
    setAnswered(null)
    setChosenId(null)
  }

  const canCopy = onCopy != null
  const canReact = onReact != null
  const canResend = onResend != null

  const actions = useMemo(
    function prepareActions(): MessageActions {
      return {
        canCopy,
        canReact,
        canResend,
        onChoose: function toggleChosen(messageId) {
          setChosenId(function toggle(currentId) {
            if (messageId == currentId) {
              return null
            }

            return messageId
          })
        },
        onAnswer: function startAnswer(message) {
          setAnswered(message)
          setChosenId(null)
          input.current?.focus()
        },
        onGoTo: function goToAnswered(messageId) {
          latest.current.goToMessage(messageId)
          setPointedId(messageId)
        },
        onCopy: function copyMessage(message) {
          latest.current.onCopy?.(message)
          setChosenId(null)
        },
        onReact: function react(messageId, emoji) {
          latest.current.onReact?.(messageId, emoji)
          setChosenId(null)
        },
        onResend: function resendMessage(messageId) {
          latest.current.resend?.(messageId)
        },
      }
    },
    [canCopy, canReact, canResend],
  )

  const newestMessage = messages.at(-1)
  const isTyping = typingNames.length > 0
  let spokenTyping = ''
  let spokenNews = ''

  if (isTyping) {
    spokenTyping = words.typing(typingNames)
  }

  if (newestMessage != null && newsIds.has(newestMessage.id)) {
    spokenNews = words.newestSays(
      readAuthorName(newestMessage, person.name, words),
      readMessageWords(newestMessage),
    )
  }

  // A screen reader only says what changed, also when somebody writes the same
  // word twice.
  if (newsIds.size % 2 == 1) {
    spokenNews += UNHEARD_SIGN
  }

  function showLine({ item: line }: { item: ConversationLine }) {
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

    const { message } = line
    let answeredMessage: ConversationMessage | undefined

    if (message.answerTo != null) {
      answeredMessage = messages.find(function isAnswered({ id }) {
        return id == message.answerTo
      })
    }

    const isChosen = chosenId == message.id
    let moreTools: readonly MessageTool[] | undefined

    if (isChosen) {
      moreTools = listMessageTools?.(message)
    }

    return (
      <ConversationMessageRow
        actions={actions}
        answered={answeredMessage}
        entrance={pickEntrance(newsIds.has(message.id))}
        isChosen={isChosen}
        moreTools={moreTools}
        isGroup={isGroup}
        isPointedAt={message.id == pointedId || message.id == shownMessageId}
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
  let earlierLabel = words.earlier

  if (earlierLoad.problem != null) {
    earlierLabel = words.tryAgain
  }

  const earlierButton = (
    <View>
      {earlierLoad.problem != null && (
        <Text role="alert" style={styles.earlierProblem}>
          {earlierLoad.problem.message}
        </Text>
      )}
      {onLoadEarlier != null && (
        <ScreenButton
          isWaiting={earlierLoad.isSending}
          label={earlierLabel}
          variant="quiet"
          onPress={function loadEarlier() {
            earlierLoad.send(onLoadEarlier)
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
      style={[styles.screen, { paddingTop: insets.top }, style]}
    >
      {insteadOfBar}

      {insteadOfBar == null && (
        <ConversationBar
          isGroup={isGroup}
          isOffline={status == 'offline'}
          person={person}
          typingNames={typingNames}
          words={words}
          flyingPictureId={flyingPictureId}
          onBack={onBack}
          onCall={onCall}
          onOpenPerson={onOpenPerson}
          onVideoCall={onVideoCall}
        />
      )}

      {status == 'loading' && <LoadingMessages label={words.loadingMessages} />}

      {status == 'failed' && (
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
              {onRetry != null && (
                <ScreenButton
                  isWaiting={isSending}
                  label={words.tryAgain}
                  variant="outline"
                  onPress={function retry() {
                    send(onRetry)
                  }}
                />
              )}
              {problem != null && (
                <Text role="alert" style={styles.problem}>
                  {problem.message}
                </Text>
              )}
            </View>
          </ScreenMoment>
        </ScrollView>
      )}

      {isReadable && messages.length == 0 && (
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

      {isShown && (
        <View ref={room} style={styles.room}>
          <FlatList
            contentContainerStyle={styles.content}
            data={lines}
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
            ListFooterComponent={earlierButton}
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
              newestWords={words.newestSays(
                readAuthorName(newestMessage, person.name, words),
                readMessageWords(newestMessage),
              )}
              words={words}
              onPress={goToNewest}
            />
          )}
        </View>
      )}

      <Announcement words={spokenTyping} />
      <Announcement words={spokenNews} />

      <View style={[styles.footer, { paddingBottom: insets.bottom + 8 }]}>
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

        {aboveField}
        {insteadOfField}

        {/* Hidden and not gone, so what somebody started to write stays. */}
        <View style={insteadOfField != null && styles.hiddenField}>
          <DraftField
            defaultDraft={defaultDraft}
            files={files}
            input={input}
            showFieldActions={showFieldActions}
            words={words}
            onAttach={onAttach}
            onDraftChange={onDraftChange}
            onRemoveFile={onRemoveFile}
            onSend={sendMessage}
          />
        </View>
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
  flyingPictureId: string | undefined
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
  flyingPictureId,
}: ConversationBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const { name, photo } = person
  let { line, presence } = person
  let drawing: AvatarDrawingFamily = 'people'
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
    <View style={styles.bar}>
      {onBack != null && (
        <BarButton icon={backArrow} label={words.back} onPress={onBack} />
      )}

      <Pressable
        accessibilityRole="button"
        disabled={onOpenPerson == null}
        style={styles.person}
        onPress={onOpenPerson}
      >
        <View aria-hidden={true}>
          <FlyingPicture
            id={flyingPictureId}
            side={pickAvatarSize('lg', design)}
          >
            <Avatar
              blinks={false}
              drawing={drawing}
              entrance="none"
              name={name}
              person={person.person}
              size="lg"
              {...(presence != null && { presence })}
            >
              {photo != null && <AvatarImage src={photo} />}
            </Avatar>
          </FlyingPicture>
        </View>
        <View style={styles.personWords}>
          <Text numberOfLines={1} style={styles.personName}>
            {name}
          </Text>
          {line != null && (
            <Text numberOfLines={1} style={styles.personLine}>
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
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={styles.barButton}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={24} name={icon} width={24} />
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

interface AnswerBarProps {
  message: ConversationMessage
  title: string
  words: ConversationWords
  onClose: () => void
}

function AnswerBar({ message, title, words, onClose }: AnswerBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Entrance preset="rise">
      <View style={styles.answer}>
        <View style={styles.answerLine} />
        <View style={styles.answerWords}>
          <Text numberOfLines={1} style={styles.answerTitle}>
            {title}
          </Text>
          <Text numberOfLines={1} style={styles.answerText}>
            {readMessageWords(message)}
          </Text>
        </View>
        <Pressable
          accessibilityLabel={words.stopAnswer}
          accessibilityRole="button"
          style={styles.barButton}
          onPress={onClose}
        >
          <CloseIcon color={design.mutedForeground} width={16} />
        </Pressable>
      </View>
    </Entrance>
  )
}

interface OfflineLineProps {
  words: string
}

function OfflineLine({ words }: OfflineLineProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View style={styles.offline}>
      <CloudIcon color={design.mutedForeground} height={16} width={16} />
      <Text style={styles.offlineWords}>{words}</Text>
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

interface LoadingMessagesProps {
  label: string
}

function LoadingMessages({ label }: LoadingMessagesProps) {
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

function pickEntrance(isNews: boolean): EntrancePreset {
  if (isNews) {
    return 'rise'
  }

  return 'none'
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      minHeight: 0,
      backgroundColor: design.background,
    },
    bar: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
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
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 21,
    },
    personLine: {
      color: design.mutedForeground,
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
    footer: {
      gap: 8,
      paddingTop: 8,
      paddingHorizontal: 12,
    },
    hiddenField: {
      display: 'none',
    },
    offline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 8,
    },
    offlineWords: {
      flex: 1,
      color: design.mutedForeground,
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
      backgroundColor: design.primary,
    },
    answerWords: {
      flex: 1,
      minWidth: 0,
    },
    answerTitle: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 19,
    },
    answerText: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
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
