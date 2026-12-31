import { type ReactNode, useState } from 'react'
import {
  KeyboardAvoidingView,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import { SearchBar } from '../../fields/search-bar/search-bar'
import type { ScreenAnswer } from '../../hooks/use-screen-send'
import { Text } from '../../words-and-labels/text/text'
import { ConversationRows } from '../conversation-rows/conversation-rows'
import type { ConversationRowsProps } from '../conversation-rows/parts'
import { EmptyInbox } from '../empty-inbox'
import { InboxBar } from '../inbox-bar'
import { arrangeInbox } from '../inbox-conversations'
import { OfflineLine } from '../offline-line'
import { NO_INSETS, type ScreenInsets } from '../screen-insets'
import { WaitingLine } from '../waiting-line'
import { INBOX_SIDE_GAP } from './row'
import { useArchiveUndo } from './undo'
import { type InboxWords, useInboxWords } from './words'

export type { InboxStatus } from '../conversation-rows/parts'
export type { InboxConversation } from '../inbox-conversations'
export type { InboxWords } from './words'

interface InboxScreenProps
  extends Pick<
    ConversationRowsProps,
    | 'conversations'
    | 'status'
    | 'footer'
    | 'flyingPictures'
    | 'onOpen'
    | 'onReadChange'
    | 'onPinnedChange'
    | 'onArchive'
  > {
  defaultSearch?: string
  onCompose?: (() => void) | undefined
  // Shows a way back for a moment after archiving.
  onUndoArchive?: ((conversationId: string) => void) | undefined
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  onBack?: (() => void) | undefined
  words?: Partial<InboxWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

export function InboxScreen({
  defaultSearch = '',
  onCompose,
  onArchive,
  onUndoArchive,
  onRetry,
  onBack,
  words: passedWords,
  insets = NO_INSETS,
  style,
  ...rowSettings
}: InboxScreenProps) {
  const styles = useStyles(createStyles)
  const words = useInboxWords(passedWords)
  const [search, setSearch] = useState(defaultSearch)
  const [isUnreadOnly, setIsUnreadOnly] = useState(false)
  const { conversations, status = 'ready', onOpen } = rowSettings
  const { archive, undoArchive, undoableConversation } = useArchiveUndo({
    conversations,
    onArchive,
    onUndoArchive,
  })

  const { pinnedConversations, otherConversations } = arrangeInbox(
    conversations,
    { search, isUnreadOnly },
  )
  const shownCount = pinnedConversations.length + otherConversations.length
  const hasConversations = conversations.length > 0
  const isMoment =
    status == 'failed' || (status != 'loading' && shownCount == 0)

  function showEverything() {
    setSearch('')
    setIsUnreadOnly(false)
  }

  let undoBar: ReactNode = null

  if (undoableConversation != null) {
    undoBar = (
      <View style={styles.undoBar}>
        <Text numberOfLines={2} style={styles.undoWords}>
          {words.archived(undoableConversation.name)}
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

      {status == 'offline' && <OfflineLine words={passedWords} />}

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

      {status != 'loading' && search == '' && (
        <WaitingLine
          conversations={conversations}
          unreadOnly={isUnreadOnly}
          words={passedWords}
          onOpen={onOpen}
          onUnreadOnlyChange={setIsUnreadOnly}
        />
      )}
    </View>
  )

  // Each part below is one area. To take an area out, delete it.
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { paddingTop: insets.top }, style]}
    >
      <InboxBar words={passedWords} onBack={onBack} onCompose={onCompose} />

      <ConversationRows
        {...rowSettings}
        search={search}
        unreadOnly={isUnreadOnly}
        header={header}
        empty={
          <EmptyInbox
            hasFailed={status == 'failed'}
            hasConversations={hasConversations}
            search={search}
            notice={undoBar}
            words={passedWords}
            onCompose={onCompose}
            onShowEverything={showEverything}
            onRetry={onRetry}
          />
        }
        words={passedWords}
        insets={insets}
        onArchive={archive}
      />

      {undoBar != null && isMoment == false && (
        <View style={[styles.undoPlace, { bottom: insets.bottom + 16 }]}>
          {undoBar}
        </View>
      )}

      {undoableConversation != null && (
        <Announcement words={words.archived(undoableConversation.name)} />
      )}
    </KeyboardAvoidingView>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      minHeight: 0,
      backgroundColor: design.background,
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
