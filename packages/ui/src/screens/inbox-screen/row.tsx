import { createContext, memo, useContext, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { BellOffIcon } from '../../icons/single/bell-off-glyph'
import { EllipsisIcon } from '../../icons/single/ellipsis-glyph'
import { PinIcon } from '../../icons/single/pin-glyph'
import { FlyingPicture } from '../../media/flying-picture/flying-picture'
import {
  Avatar,
  type AvatarDrawingFamily,
  AvatarImage,
} from '../../people/avatar/avatar'
import { HighlightText } from '../../words-and-labels/highlight-text/highlight-text'
import { Text } from '../../words-and-labels/text/text'
import { type InboxConversation, isUnread } from '../inbox-conversations'
import { type InboxAction, InboxSwipe } from './swipe'
import type { InboxWords } from './words'

// Every letter of a search reaches only the marked texts, not whole rows.
export const InboxSearch = createContext('')

interface InboxRowProps {
  conversation: InboxConversation
  words: InboxWords
  open: boolean
  onOpenChange: (conversationId: string, open: boolean) => void
  onPress: (conversationId: string) => void
  onReadChange?: ((conversationId: string, read: boolean) => void) | undefined
  onPinnedChange?:
    | ((conversationId: string, pinned: boolean) => void)
    | undefined
  onArchive?: ((conversationId: string) => void) | undefined
  flyingPictureId: string | undefined
}

export const InboxRow = memo(function InboxRow({
  conversation,
  flyingPictureId,
  words,
  open,
  onOpenChange,
  onPress,
  onReadChange,
  onPinnedChange,
  onArchive,
}: InboxRowProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const [isReached, setIsReached] = useState(false)
  const wasPulled = useRef(false)

  const {
    id,
    name,
    photo,
    person,
    presence,
    time,
    pinned: isPinned,
    muted: isMuted,
  } = conversation
  const unread = isUnread(conversation)
  let drawing: AvatarDrawingFamily = 'people'

  // A group is not one face.
  if (conversation.group) {
    drawing = 'forms'
  }

  let readAction: InboxAction | undefined
  const endActions: InboxAction[] = []

  let pinLabel = words.pin

  if (isPinned) {
    pinLabel = words.unpin
  }

  if (onReadChange != null) {
    readAction = {
      label: words.markUnread,
      icon: 'dot',
      onPress: function markUnread() {
        onReadChange(id, false)
      },
    }
  }

  if (onReadChange != null && unread) {
    readAction = {
      label: words.markRead,
      icon: 'check',
      onPress: function markRead() {
        onReadChange(id, true)
      },
    }
  }

  if (onPinnedChange != null) {
    endActions.push({
      label: pinLabel,
      icon: 'pin',
      onPress: function changePinned() {
        onPinnedChange(id, isPinned != true)
      },
    })
  }

  if (onArchive != null) {
    endActions.push({
      label: words.archive,
      icon: 'folder',
      takesRowAway: true,
      onPress: function archive() {
        onArchive(id)
      },
    })
  }

  const hasMoreButton = IS_WEB && endActions.length > 0
  const allActions = [...endActions]

  if (readAction != null) {
    allActions.unshift(readAction)
  }

  function actByName({ nativeEvent }: AccessibilityActionEvent) {
    const chosenAction = allActions.find(function isChosen(action) {
      return action.label == nativeEvent.actionName
    })

    chosenAction?.onPress()
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [styles.row, pressed && styles.pressed]
  }

  return (
    <InboxSwipe
      endActions={endActions}
      open={open}
      startAction={readAction}
      onOpenChange={function changeOpen(nextOpen) {
        onOpenChange(id, nextOpen)
      }}
      onPulledChange={function rememberPull(pulled) {
        wasPulled.current = pulled
      }}
    >
      <View
        onPointerEnter={function showMore() {
          setIsReached(true)
        }}
        onPointerLeave={function hideMore() {
          setIsReached(false)
        }}
      >
        <Pressable
          accessibilityActions={allActions.map(function nameAction(action) {
            return { name: action.label, label: action.label }
          })}
          accessibilityLabel={describeRow(conversation, words)}
          accessibilityRole="button"
          style={pickRowLook}
          onAccessibilityAction={actByName}
          onPress={function openConversation() {
            if (wasPulled.current) {
              wasPulled.current = false
              return
            }

            if (open) {
              onOpenChange(id, false)
              return
            }

            onPress(id)
          }}
        >
          <View aria-hidden={true} style={styles.face}>
            <FlyingPicture id={flyingPictureId} side={INBOX_FACE_SIDE}>
              <Avatar
                blinks={false}
                drawing={drawing}
                entrance="none"
                name={name}
                person={person}
                size="lg"
                style={styles.avatar}
                {...(presence != null && { presence })}
              >
                {photo != null && <AvatarImage src={photo} />}
              </Avatar>
            </FlyingPicture>
          </View>

          <View style={styles.words}>
            <View style={styles.firstLine}>
              <SearchedText
                style={[styles.name, unread && styles.nameUnread]}
                text={name}
              />

              {isPinned && (
                <PinIcon
                  color={design.mutedForeground}
                  height={14}
                  width={14}
                />
              )}

              {isMuted && (
                <BellOffIcon
                  color={design.mutedForeground}
                  height={14}
                  width={14}
                />
              )}

              <Text
                style={[
                  styles.time,
                  unread && styles.timeUnread,
                  hasMoreButton && (isReached || open) && styles.timeHidden,
                ]}
              >
                {time}
              </Text>
            </View>

            <View style={styles.secondLine}>
              <LastLine conversation={conversation} words={words} />

              {unread && (
                <View style={[styles.count, isMuted && styles.countMuted]}>
                  <Text
                    style={[styles.countText, isMuted && styles.countTextMuted]}
                  >
                    {conversation.unreadCount}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </Pressable>

        {hasMoreButton && (
          <Pressable
            accessibilityLabel={words.more(name)}
            accessibilityRole="button"
            aria-expanded={open}
            style={[styles.more, (isReached || open) && styles.moreShown]}
            onBlur={function leaveMore() {
              setIsReached(false)
            }}
            onFocus={function reachMore() {
              setIsReached(true)
            }}
            onPress={function toggleButtons() {
              onOpenChange(id, open == false)
            }}
          >
            <EllipsisIcon color={design.foreground} height={20} width={20} />
          </Pressable>
        )}
      </View>
    </InboxSwipe>
  )
})

interface SearchedTextProps {
  text: string
  style: StyleProp<TextStyle>
}

function SearchedText({ text, style }: SearchedTextProps) {
  const search = useContext(InboxSearch)

  return (
    <HighlightText
      numberOfLines={1}
      search={search}
      style={style}
      text={text}
    />
  )
}

interface LastLineProps {
  conversation: InboxConversation
  words: InboxWords
}

// What matters most right now: who is typing, what you never sent, or the last
// message.
function LastLine({ conversation, words }: LastLineProps) {
  const styles = useStyles(createStyles)
  const { typingNames, draft, status, lastMessage } = conversation

  if (typingNames != null && typingNames.length > 0) {
    return (
      <Text numberOfLines={1} style={[styles.message, styles.messageLoud]}>
        {words.typing(typingNames)}
      </Text>
    )
  }

  if (draft != null && draft != '') {
    return (
      <Text numberOfLines={1} style={styles.message}>
        <Text style={styles.messageLoud}>{words.draft} </Text>
        {draft}
      </Text>
    )
  }

  if (status == 'failed') {
    return (
      <Text numberOfLines={1} style={styles.message}>
        <Text style={styles.messageFailed}>{words.notSent} </Text>
        {lastMessage}
      </Text>
    )
  }

  return (
    <SearchedText
      style={[styles.message, isUnread(conversation) && styles.messageUnread]}
      text={writeLastMessage(conversation, words)}
    />
  )
}

function writeLastMessage(
  { lastMessage, mine: isMine, lastAuthor }: InboxConversation,
  words: InboxWords,
) {
  if (isMine) {
    return `${words.you} ${lastMessage}`
  }

  if (lastAuthor != null) {
    return `${lastAuthor}: ${lastMessage}`
  }

  return lastMessage
}

function describeRow(conversation: InboxConversation, words: InboxWords) {
  const { name, time, draft, typingNames, status } = conversation
  const parts = [name]

  if (conversation.unreadCount != null && isUnread(conversation)) {
    parts.push(words.unreadMessages(conversation.unreadCount))
  }

  if (typingNames != null && typingNames.length > 0) {
    parts.push(words.typing(typingNames))
  }

  if (draft != null && draft != '') {
    parts.push(`${words.draft} ${draft}`)
  }

  if (status == 'failed') {
    parts.push(words.notSent)
  }

  parts.push(writeLastMessage(conversation, words), time)

  return parts.join(', ')
}

export const INBOX_SIDE_GAP = 24
export const INBOX_FACE_SIDE = 52

const IS_WEB = Platform.OS == 'web'
const GAP_AFTER_FACE = 14

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: GAP_AFTER_FACE,
      paddingHorizontal: INBOX_SIDE_GAP,
      ...drawInsideRing(design.radiusPanel),
    },
    pressed: {
      backgroundColor: design.accent,
    },
    face: {
      width: INBOX_FACE_SIDE,
      height: INBOX_FACE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // The largest avatar of a list is smaller than the face of a person here.
    avatar: {
      transform: [{ scale: INBOX_FACE_SIDE / design.controlHeightLarge }],
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: 3,
      paddingVertical: 15,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    firstLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    name: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 16,
      fontWeight: '500',
      lineHeight: 22,
    },
    nameUnread: {
      fontWeight: '700',
    },
    time: {
      marginStart: 'auto',
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
    timeUnread: {
      color: design.foreground,
      fontWeight: '600',
    },
    // The three dots stand here while a mouse or the keyboard is on the row.
    timeHidden: {
      opacity: 0,
    },
    secondLine: {
      minHeight: 22,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    message: {
      flex: 1,
      minWidth: 0,
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    messageUnread: {
      color: design.foreground,
    },
    messageLoud: {
      color: design.primaryInk,
      fontWeight: '600',
    },
    messageFailed: {
      color: design.destructiveInk,
      fontWeight: '600',
    },
    count: {
      minWidth: 22,
      height: 22,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 7,
      borderRadius: 11,
      backgroundColor: design.primary,
    },
    countMuted: {
      backgroundColor: design.secondary,
    },
    countText: {
      color: design.primaryForeground,
      fontSize: 12,
      fontWeight: '700',
      lineHeight: 16,
      fontVariant: ['tabular-nums'],
    },
    countTextMuted: {
      color: design.mutedForeground,
    },
    // Stands over the time, for a mouse and for keys. A finger pulls the row.
    more: {
      position: 'absolute',
      top: 4,
      end: INBOX_SIDE_GAP - 12,
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      opacity: 0,
      pointerEvents: 'none',
    },
    moreShown: {
      opacity: 1,
      pointerEvents: 'auto',
    },
  })

  return styles
}

prepareStyles(createStyles)
