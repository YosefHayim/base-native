import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Icon, type IconName } from '../icons/icon/icon'
import { CheckIcon } from '../icons/single/check-glyph'
import { Text } from '../words-and-labels/text/text'
import {
  findLongestWaiting,
  type InboxConversation,
  isWaiting,
} from './inbox-conversations'
import { type InboxWords, useInboxWords } from './inbox-screen/words'

interface WaitingLineProps {
  // Without any, nothing is shown.
  conversations: readonly InboxConversation[]
  // Only what is unread is shown right now.
  unreadOnly: boolean
  words?: Partial<InboxWords> | undefined
  onOpen: (conversationId: string) => void
  onUnreadOnlyChange: (isUnreadOnly: boolean) => void
  style?: StyleProp<ViewStyle>
}

// An inbox shows the newest first, so whoever waits the longest slips out of
// sight. This line brings them back.
export function WaitingLine({
  conversations,
  unreadOnly: isUnreadOnly,
  words: passedWords,
  onOpen,
  onUnreadOnlyChange,
  style,
}: WaitingLineProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useInboxWords(passedWords)
  const isRightToLeft = useRightToLeft()

  if (conversations.length == 0) {
    return null
  }

  const waitingCount = conversations.filter(isWaiting).length
  const longestWaiting = findLongestWaiting(conversations)
  let arrow: IconName = 'chevron-right'

  if (isRightToLeft) {
    arrow = 'chevron-left'
  }

  if (longestWaiting == null && isUnreadOnly == false) {
    return (
      <View style={[styles.waitingLine, style]}>
        <CheckIcon color={design.mutedForeground} height={18} width={18} />
        <Text style={styles.allRead}>{words.allRead}</Text>
      </View>
    )
  }

  return (
    <View style={[styles.waitingLine, style]}>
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
  })

  return styles
}

prepareStyles(createStyles)
