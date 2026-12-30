import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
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
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { Skeleton } from '../feedback/skeleton'
import { SearchBar } from '../fields/search-bar'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { CheckIcon } from '../icons/single/check-glyph'
import { CloudIcon } from '../icons/single/cloud-glyph'
import { EditIcon } from '../icons/single/edit-glyph'
import { Illustration } from '../illustrations/illustration'
import { Text } from '../words-and-labels/text'
import {
  arrangeInbox,
  findLongestWaiting,
  type InboxConversation,
  isWaiting,
} from './inbox-conversations'
import {
  INBOX_FACE_SIDE,
  INBOX_SIDE_GAP,
  InboxRow,
  InboxSearch,
} from './inbox-screen-row'
import { englishInboxScreenWords, type InboxWords } from './inbox-screen-words'
import { ScreenButton } from './screen-button'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenMoment } from './screen-moment'

export type { InboxConversation } from './inbox-conversations'
export type { InboxWords } from './inbox-screen-words'

export type InboxStatus = 'ready' | 'loading' | 'offline' | 'failed'

interface InboxScreenProps {
  // The newest first. The pinned ones move to the top by themselves.
  conversations: readonly InboxConversation[]
  status?: InboxStatus
  defaultSearch?: string
  onOpen: (conversationId: string) => void
  onCompose?: (() => void) | undefined
  onReadChange?: ((conversationId: string, read: boolean) => void) | undefined
  onPinnedChange?:
    | ((conversationId: string, pinned: boolean) => void)
    | undefined
  onArchive?: ((conversationId: string) => void) | undefined
  // Shows a way back for a moment after archiving.
  onUndoArchive?: ((conversationId: string) => void) | undefined
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  onBack?: (() => void) | undefined
  // Stands under the last conversation, such as a ListFooter that loads more.
  footer?: ReactNode
  // Inside of a FlyingPictureRoom, the picture of a row flies to the next
  // screen that shows a picture with the id of the conversation.
  flyingPictures?: boolean
  words?: Partial<InboxWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}
const UNDO_MILLISECONDS = 6000

export function InboxScreen({
  conversations,
  status = 'ready',
  defaultSearch = '',
  onOpen,
  onCompose,
  onReadChange,
  onPinnedChange,
  onArchive,
  onUndoArchive,
  onRetry,
  onBack,
  footer,
  flyingPictures: hasFlyingPictures = false,
  words: passedWords,
  insets = NO_INSETS,
  style,
}: InboxScreenProps) {
  const styles = useStyles(createStyles)
  const words = useWords('inboxScreen', englishInboxScreenWords, passedWords)

  const [search, setSearch] = useState(defaultSearch)
  const [isUnreadOnly, setIsUnreadOnly] = useState(false)
  const [openRowId, setOpenRowId] = useState<string | null>(null)
  const [archivedConversation, setArchivedConversation] =
    useState<InboxConversation | null>(null)

  const knownConversations = useMemo(
    function leaveOutWhatNobodyKnows() {
      if (status != 'offline') {
        return conversations
      }

      // Nobody knows who is online or typing without a connection.
      return conversations.map(function quieten(conversation) {
        return { ...conversation, presence: undefined, typingNames: undefined }
      })
    },
    [conversations, status],
  )

  const { pinnedConversations, otherConversations } = arrangeInbox(
    knownConversations,
    { search, isUnreadOnly },
  )
  const shownConversations = [...pinnedConversations, ...otherConversations]
  const hasConversations = conversations.length > 0
  const isMoment =
    status == 'failed' ||
    (status != 'loading' && shownConversations.length == 0)
  let roomAtTheEnd = 24

  // The button of a moment stands as low as on every other screen.
  if (isMoment) {
    roomAtTheEnd = 16
  }

  const listContent = [
    styles.listContent,
    { paddingBottom: insets.bottom + roomAtTheEnd },
  ]

  // Only what really left the list was archived.
  const isArchived =
    archivedConversation != null &&
    conversations.every(function isAnother({ id }) {
      return id != archivedConversation.id
    })

  const changeOpenRow = useCallback(function changeOpenRow(
    conversationId: string,
    open: boolean,
  ) {
    if (open) {
      setOpenRowId(conversationId)
      return
    }

    setOpenRowId(function closeOwnRow(openId) {
      if (openId == conversationId) {
        return null
      }

      return openId
    })
  }, [])

  useEffect(
    function forgetArchived() {
      if (archivedConversation == null) {
        return
      }

      const forgetting = setTimeout(function hideUndo() {
        setArchivedConversation(null)
      }, UNDO_MILLISECONDS)

      return function keepUndo() {
        clearTimeout(forgetting)
      }
    },
    [archivedConversation],
  )

  const archive = useCallback(
    function archive(conversationId: string) {
      const conversation = conversations.find(function isChosen({ id }) {
        return id == conversationId
      })

      setOpenRowId(null)
      setArchivedConversation(conversation ?? null)
      onArchive?.(conversationId)
    },
    [conversations, onArchive],
  )

  function undoArchive() {
    if (archivedConversation != null) {
      onUndoArchive?.(archivedConversation.id)
    }

    setArchivedConversation(null)
  }

  function showEverything() {
    setSearch('')
    setIsUnreadOnly(false)
  }

  function showRow({ item: conversation }: { item: InboxConversation }) {
    let flyingPictureId: string | undefined

    if (hasFlyingPictures) {
      flyingPictureId = conversation.id
    }

    return (
      <InboxRow
        conversation={conversation}
        flyingPictureId={flyingPictureId}
        open={openRowId == conversation.id}
        words={words}
        onArchive={onArchive && archive}
        onOpenChange={changeOpenRow}
        onPinnedChange={onPinnedChange}
        onPress={onOpen}
        onReadChange={onReadChange}
      />
    )
  }

  let undoBar: ReactNode = null

  if (isArchived && onUndoArchive != null) {
    undoBar = (
      <View style={styles.undoBar}>
        <Text numberOfLines={2} style={styles.undoWords}>
          {words.archived(archivedConversation.name)}
        </Text>
        <Pressable
          accessibilityLabel={words.undo}
          accessibilityRole="button"
          style={styles.undoButton}
          onPress={undoArchive}
        >
          <Text style={styles.undoLabel}>{words.undo}</Text>
        </Pressable>
      </View>
    )
  }

  const header = (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={styles.title}>
        {words.title}
      </Text>

      {status == 'offline' && (
        <View style={styles.offline}>
          <OfflineSign />
          <Text style={styles.offlineWords}>{words.offline}</Text>
        </View>
      )}

      {hasConversations && status != 'loading' && (
        <SearchBar
          words={{ cancel: words.cancel, clearSearch: words.clearSearch }}
          entrance="none"
          label={words.search}
          placeholder={words.search}
          size="lg"
          value={search}
          onChangeText={setSearch}
        />
      )}

      {hasConversations && status != 'loading' && search == '' && (
        <WaitingLine
          conversations={conversations}
          isUnreadOnly={isUnreadOnly}
          words={words}
          onOpen={onOpen}
          onUnreadOnlyChange={setIsUnreadOnly}
        />
      )}
    </View>
  )

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { paddingTop: insets.top }, style]}
    >
      <View style={styles.bar}>
        {onBack != null && <BackButton label={words.back} onPress={onBack} />}
        {onCompose != null && (
          <Pressable
            accessibilityLabel={words.compose}
            accessibilityRole="button"
            style={[styles.barButton, styles.compose]}
            onPress={onCompose}
          >
            <ComposeSign />
          </Pressable>
        )}
      </View>

      {status == 'loading' && (
        <View style={styles.list}>
          {header}
          <LoadingRows label={words.loadingMessages} />
        </View>
      )}

      {status == 'failed' && (
        <ScrollView
          contentContainerStyle={listContent}
          keyboardShouldPersistTaps="handled"
          style={styles.list}
        >
          {header}
          <FailedNote undoBar={undoBar} words={words} onRetry={onRetry} />
        </ScrollView>
      )}

      {status != 'loading' && status != 'failed' && (
        <InboxSearch value={search}>
          <FlatList
            ListEmptyComponent={
              <EmptyNote
                hasConversations={hasConversations}
                search={search}
                undoBar={undoBar}
                words={words}
                onCompose={onCompose}
                onShowEverything={showEverything}
              />
            }
            ListFooterComponent={<View>{footer}</View>}
            ListHeaderComponent={header}
            contentContainerStyle={listContent}
            data={shownConversations}
            extraData={openRowId}
            initialNumToRender={ROWS_ON_ONE_SCREEN}
            keyExtractor={readId}
            keyboardShouldPersistTaps="handled"
            renderItem={showRow}
            style={styles.list}
          />
        </InboxSearch>
      )}

      {undoBar != null && isMoment == false && (
        <View style={[styles.undoPlace, { bottom: insets.bottom + 16 }]}>
          {undoBar}
        </View>
      )}

      {isArchived && onUndoArchive != null && (
        <Announcement words={words.archived(archivedConversation.name)} />
      )}
    </KeyboardAvoidingView>
  )
}

interface WaitingLineProps {
  conversations: readonly InboxConversation[]
  isUnreadOnly: boolean
  words: InboxWords
  onOpen: (conversationId: string) => void
  onUnreadOnlyChange: (isUnreadOnly: boolean) => void
}

// An inbox shows the newest first, so whoever waits the longest slips out of
// sight. This line brings them back.
function WaitingLine({
  conversations,
  isUnreadOnly,
  words,
  onOpen,
  onUnreadOnlyChange,
}: WaitingLineProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()

  const waitingCount = conversations.filter(isWaiting).length
  const longestWaiting = findLongestWaiting(conversations)
  let arrow: IconName = 'chevron-right'

  if (isRightToLeft) {
    arrow = 'chevron-left'
  }

  if (longestWaiting == null && isUnreadOnly == false) {
    return (
      <View style={styles.waitingLine}>
        <CheckIcon color={design.mutedForeground} height={18} width={18} />
        <Text style={styles.allRead}>{words.allRead}</Text>
      </View>
    )
  }

  return (
    <View style={styles.waitingLine}>
      <Pressable
        accessibilityLabel={words.unread(waitingCount)}
        accessibilityRole="button"
        aria-pressed={isUnreadOnly}
        hitSlop={4}
        style={styles.unreadTouch}
        onPress={function toggleUnread() {
          onUnreadOnlyChange(isUnreadOnly == false)
        }}
      >
        <View
          style={[styles.unreadButton, isUnreadOnly && styles.unreadButtonOn]}
        >
          <Text
            style={[styles.unreadWords, isUnreadOnly && styles.unreadWordsOn]}
          >
            {words.unread(waitingCount)}
          </Text>
        </View>
      </Pressable>

      {longestWaiting != null && (
        <Pressable
          accessibilityLabel={words.waitedLongest(longestWaiting.name)}
          accessibilityRole="button"
          style={styles.longest}
          onPress={function openLongestWaiting() {
            onOpen(longestWaiting.id)
          }}
        >
          <Text numberOfLines={2} style={styles.longestWords}>
            {words.waitedLongest(longestWaiting.name)}
          </Text>
          <Icon
            color={design.mutedForeground}
            height={16}
            name={arrow}
            width={16}
          />
        </Pressable>
      )}
    </View>
  )
}

interface BackButtonProps {
  label: string
  onPress: () => void
}

function BackButton({ label, onPress }: BackButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  let arrow: IconName = 'chevron-left'

  if (isRightToLeft) {
    arrow = 'chevron-right'
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={styles.barButton}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={24} name={arrow} width={24} />
    </Pressable>
  )
}

function ComposeSign() {
  const design = useDesign()

  return <EditIcon color={design.foreground} height={24} width={24} />
}

function OfflineSign() {
  const design = useDesign()

  return <CloudIcon color={design.mutedForeground} height={18} width={18} />
}

interface EmptyNoteProps {
  hasConversations: boolean
  search: string
  undoBar: ReactNode
  words: InboxWords
  onCompose: (() => void) | undefined
  onShowEverything: () => void
}

function EmptyNote({
  hasConversations,
  search,
  undoBar,
  words,
  onCompose,
  onShowEverything,
}: EmptyNoteProps) {
  if (hasConversations == false) {
    return (
      <Note
        line={words.emptyLine}
        picture={<Illustration entrance="none" subject="chat" />}
        title={words.emptyTitle}
        undoBar={undoBar}
      >
        {onCompose != null && (
          <ScreenButton label={words.compose} onPress={onCompose} />
        )}
      </Note>
    )
  }

  if (search != '') {
    return (
      <Note
        line={words.nothingFoundLine}
        title={words.nothingFound(search.trim())}
        undoBar={undoBar}
      >
        <ScreenButton
          label={words.showAll}
          variant="outline"
          onPress={onShowEverything}
        />
      </Note>
    )
  }

  return (
    <Note
      line={words.allReadLine}
      picture={<Illustration entrance="none" subject="inbox" />}
      title={words.allReadTitle}
      undoBar={undoBar}
    >
      <ScreenButton
        label={words.showAll}
        variant="outline"
        onPress={onShowEverything}
      />
    </Note>
  )
}

interface FailedNoteProps {
  undoBar: ReactNode
  words: InboxWords
  onRetry: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
}

function FailedNote({ undoBar, words, onRetry }: FailedNoteProps) {
  const styles = useStyles(createStyles)
  const { send, isSending, problem } = useScreenSend(words.stillFailed)

  return (
    <Note
      line={words.failedLine}
      picture={<Illustration entrance="none" subject="cloud" />}
      title={words.failedTitle}
      undoBar={undoBar}
    >
      {problem != null && (
        <Text role="alert" style={styles.problem}>
          {problem.message}
        </Text>
      )}
      {onRetry != null && (
        <ScreenButton
          isWaiting={isSending}
          label={words.tryAgain}
          onPress={function retry() {
            send(onRetry)
          }}
        />
      )}
    </Note>
  )
}

interface NoteProps {
  title: string
  line: string
  picture?: ReactNode
  undoBar: ReactNode
  children?: ReactNode
}

function Note({ title, line, picture, undoBar, children }: NoteProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.note}>
      <ScreenMoment
        footer={children}
        line={line}
        notice={undoBar}
        picture={picture}
        size="small"
        title={title}
      />
    </View>
  )
}

interface LoadingRowsProps {
  label: string
}

function LoadingRows({ label }: LoadingRowsProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessible={true} aria-busy={true} aria-label={label} role="status">
      {LOADING_WIDTHS.map(function showLoadingRow(width) {
        return (
          <View key={width} style={styles.loadingRow}>
            <Skeleton entrance="none" style={styles.loadingFace} />
            <View style={styles.loadingWords}>
              <Skeleton entrance="none" style={styles.loadingName} />
              <Skeleton
                entrance="none"
                style={[styles.loadingLine, { width }]}
              />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function readId(conversation: InboxConversation) {
  return conversation.id
}

const ROWS_ON_ONE_SCREEN = 12
const TOUCH_SIDE = 44
const LOADING_WIDTHS = [212, 168, 236, 190, 148, 224, 176] as const

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      minHeight: 0,
      backgroundColor: design.background,
    },
    bar: {
      height: 52,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    barButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    compose: {
      marginStart: 'auto',
    },
    list: {
      flex: 1,
    },
    listContent: {
      flexGrow: 1,
    },
    header: {
      gap: 14,
      paddingTop: 12,
      paddingBottom: 6,
      paddingHorizontal: INBOX_SIDE_GAP,
    },
    title: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    offline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.accent,
    },
    offlineWords: {
      flex: 1,
      color: design.foreground,
      fontSize: 14,
      lineHeight: 19,
    },
    waitingLine: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    allRead: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 20,
    },
    unreadTouch: {
      height: TOUCH_SIDE,
      justifyContent: 'center',
    },
    unreadButton: {
      height: 34,
      justifyContent: 'center',
      paddingHorizontal: 14,
      borderRadius: 17,
      backgroundColor: design.secondary,
    },
    unreadButtonOn: {
      backgroundColor: design.primary,
    },
    unreadWords: {
      color: design.secondaryForeground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
    unreadWordsOn: {
      color: design.primaryForeground,
    },
    longest: {
      flex: 1,
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    longestWords: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    note: {
      flexGrow: 1,
      paddingTop: 12,
      paddingHorizontal: INBOX_SIDE_GAP,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
    loadingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingVertical: 14,
      paddingHorizontal: INBOX_SIDE_GAP,
    },
    loadingFace: {
      width: INBOX_FACE_SIDE,
      height: INBOX_FACE_SIDE,
      borderRadius: INBOX_FACE_SIDE / 2,
    },
    loadingWords: {
      flex: 1,
      gap: 9,
    },
    loadingName: {
      width: 116,
      height: 13,
    },
    loadingLine: {
      maxWidth: '100%',
      height: 12,
    },
    undoPlace: {
      position: 'absolute',
      start: 16,
      end: 16,
      alignItems: 'center',
    },
    undoBar: {
      width: '100%',
      maxWidth: 420,
      minHeight: 52,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingStart: 18,
      paddingEnd: 6,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.primary,
    },
    undoWords: {
      flex: 1,
      color: design.primaryForeground,
      fontSize: 15,
      lineHeight: 20,
    },
    undoButton: {
      minWidth: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
      outlineColor: design.primaryForeground,
    },
    undoLabel: {
      color: design.primaryForeground,
      fontSize: 15,
      fontWeight: '700',
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
