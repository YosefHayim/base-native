import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { bellScene } from '../illustrations/illustration/bell'
import { Text } from '../words-and-labels/text/text'
import type { NotificationKind } from './notifications-rules'
import { NOTIFICATION_SIDE_GAP } from './notifications-screen/row'
import {
  type NotificationsWords,
  useNotificationsWords,
} from './notifications-screen/words'
import { OrderPicture } from './order-screen-parts'
import { ScreenButton } from './screen-button'

interface NoNotificationsProps {
  // What is chosen to be seen alone: 'all', 'unread' or the id of a kind.
  filter?: string
  // True when the filter hides them all.
  hasNotifications?: boolean
  kinds?: readonly NotificationKind[] | undefined
  words?: Partial<NotificationsWords> | undefined
  onShowAll?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// What stands where the list would be when there is nothing to list.
export function NoNotifications({
  filter,
  hasNotifications = false,
  kinds = [],
  words: passedWords,
  onShowAll,
  style,
}: NoNotificationsProps) {
  const styles = useStyles(createStyles)
  const words = useNotificationsWords(passedWords)
  const chosenKind = kinds.find(function isChosen({ id }) {
    return id == filter
  })
  let title = words.emptyTitle
  let line = words.emptyLine

  if (hasNotifications) {
    title = words.allReadTitle
    line = words.allReadLine
  }

  if (hasNotifications && chosenKind != null) {
    title = words.nothingHereTitle.replace('{kind}', chosenKind.label)
    line = words.nothingHereLine
  }

  return (
    <View style={[styles.empty, style]}>
      <OrderPicture scene={bellScene} />
      <View style={styles.emptyWords}>
        <Text accessibilityRole="header" style={styles.emptyTitle}>
          {title}
        </Text>
        <Text style={styles.emptyLine}>{line}</Text>
      </View>
      {hasNotifications && onShowAll != null && (
        <ScreenButton
          label={words.showAll}
          variant="outline"
          onPress={onShowAll}
        />
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    empty: {
      gap: 20,
      paddingTop: 28,
      paddingHorizontal: NOTIFICATION_SIDE_GAP,
    },
    emptyWords: {
      gap: 6,
    },
    emptyTitle: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 26,
    },
    emptyLine: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
  })

  return styles
}

prepareStyles(createStyles)
