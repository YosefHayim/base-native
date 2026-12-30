import { type ReactNode, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  Toast,
  ToastAction,
  ToastTitle,
  ToastViewport,
} from '../feedback/toast'
import type { ScreenAnswer } from '../hooks/use-screen-send'
import { bellScene } from '../illustrations/illustration-bell'
import { Text } from '../words-and-labels/text'
import { NoNotifications } from './no-notifications'
import { NotificationRows } from './notification-rows'
import { useRowMemory } from './notification-rows-parts'
import { NotificationsBar } from './notifications-bar'
import {
  type AppNotification,
  filterNotifications,
  listUnreadIds,
  type NotificationKind,
  waitsForAnswer,
} from './notifications-rules'
import {
  type AnswerNotification,
  NOTIFICATION_SIDE_GAP,
} from './notifications-screen-row'
import {
  type NotificationsWords,
  useNotificationsWords,
} from './notifications-screen-words'
import { LoadFailed } from './order-screen-parts'
import { type ScreenChoice, ScreenChoices } from './screen-choices'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenOfflineNote } from './screen-offline-note'

export type {
  AppNotification,
  NotificationAction,
  NotificationKind,
  NotificationPerson,
} from './notifications-rules'
export type { NotificationsWords } from './notifications-screen-words'

export type NotificationsStatus = 'ready' | 'loading' | 'offline' | 'failed'

interface NotificationsScreenProps {
  notifications: readonly AppNotification[]
  // Decides what is today and yesterday. The screen never reads the clock.
  now: Date
  // What people can choose to see alone, such as Orders and Team.
  kinds?: readonly NotificationKind[]
  // 'all', 'unread' or the id of a kind.
  defaultFilter?: string
  status?: NotificationsStatus
  onOpen: (notificationId: string) => void
  onReadChange?: ((ids: readonly string[], read: boolean) => void) | undefined
  // Set `answer` of the notification once it worked, or give back what didn't.
  onAnswer?: AnswerNotification | undefined
  onRemove?: ((notificationId: string) => void) | undefined
  // Shows a way back for a moment after removing.
  onUndoRemove?: ((notificationId: string) => void) | undefined
  onSettings?: (() => void) | undefined
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  onBack?: (() => void) | undefined
  // Stands under the last one, such as a ListFooter that loads more.
  footer?: ReactNode
  locale?: string
  words?: Partial<NotificationsWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

type UndoableChange =
  | { change: 'read'; ids: readonly string[] }
  | { change: 'removed'; ids: readonly string[] }

const NO_KINDS: readonly NotificationKind[] = []
const UNDO_MILLISECONDS = 6000
const ALL = 'all'
const UNREAD = 'unread'

export function NotificationsScreen({
  notifications,
  now,
  kinds = NO_KINDS,
  defaultFilter = ALL,
  status = 'ready',
  onOpen,
  onReadChange,
  onAnswer,
  onRemove,
  onUndoRemove,
  onSettings,
  onRetry,
  onBack,
  footer,
  locale,
  words: passedWords,
  insets = NO_INSETS,
  style,
}: NotificationsScreenProps) {
  const styles = useStyles(createStyles)
  const words = useNotificationsWords(passedWords)
  const [filter, setFilter] = useState(defaultFilter)
  const [lastChange, setLastChange] = useState<UndoableChange | null>(null)
  // Kept here, so it survives while the list is taken away.
  const rowMemory = useRowMemory()

  const shownNotifications = filterNotifications(notifications, filter)
  const unreadIds = listUnreadIds(shownNotifications)
  const isOffline = status == 'offline'

  // Only what really left the list was removed.
  const isUndoShown =
    lastChange != null &&
    (lastChange.change == 'read' ||
      notifications.every(function isAnother({ id }) {
        return lastChange.ids.includes(id) == false
      }))

  function markAllRead() {
    onReadChange?.(unreadIds, true)
    setLastChange({ change: 'read', ids: unreadIds })
  }

  function remove(notificationId: string) {
    onRemove?.(notificationId)

    if (onUndoRemove != null) {
      setLastChange({ change: 'removed', ids: [notificationId] })
    }
  }

  function undo() {
    if (lastChange == null) {
      return
    }

    if (lastChange.change == 'read') {
      onReadChange?.(lastChange.ids, false)
    }

    if (lastChange.change == 'removed') {
      for (const removedId of lastChange.ids) {
        onUndoRemove?.(removedId)
      }
    }

    setLastChange(null)
  }

  if (status == 'failed') {
    return (
      <LoadFailed
        backLabel={words.back}
        insets={insets}
        scene={bellScene}
        style={style}
        words={words}
        onBack={onBack}
        onRetry={onRetry}
      />
    )
  }

  const hasNotifications = notifications.length > 0
  let markAllReadPress: (() => void) | undefined

  if (onReadChange != null && unreadIds.length > 0 && status != 'loading') {
    markAllReadPress = markAllRead
  }

  let offlineWords = words.offline

  if (shownNotifications.some(waitsForAnswer)) {
    offlineWords = words.offlineWaiting
  }

  const header = (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={styles.title}>
        {words.title}
      </Text>

      {isOffline && <ScreenOfflineNote words={offlineWords} />}

      {hasNotifications && status != 'loading' && (
        <ScreenChoices
          choices={listChoices(notifications, { kinds, words })}
          chosenId={filter}
          label={words.filters}
          onChoose={setFilter}
        />
      )}
    </View>
  )

  // Each area below can be taken out: delete its lines.
  return (
    <View style={[styles.screen, { paddingTop: insets.top }, style]}>
      <NotificationsBar
        words={passedWords}
        onBack={onBack}
        onMarkAllRead={markAllReadPress}
        onSettings={onSettings}
      />

      <NotificationRows
        bottomInset={insets.bottom}
        empty={
          <NoNotifications
            filter={filter}
            hasNotifications={hasNotifications}
            kinds={kinds}
            words={passedWords}
            onShowAll={function showAll() {
              setFilter(ALL)
            }}
          />
        }
        filter={filter}
        footer={footer}
        header={header}
        isLoading={status == 'loading'}
        isOffline={isOffline}
        locale={locale}
        memory={rowMemory}
        notifications={notifications}
        now={now}
        words={passedWords}
        onAnswer={onAnswer}
        onOpen={onOpen}
        onReadChange={onReadChange}
        onRemove={onRemove && remove}
      />

      {isUndoShown && (
        <ToastViewport bottomInset={insets.bottom}>
          <Toast
            duration={UNDO_MILLISECONDS}
            key={`${lastChange.change} ${lastChange.ids.join(' ')}`}
            style={styles.undoToast}
            onClose={function forgetChange() {
              setLastChange(null)
            }}
          >
            <View style={styles.undo}>
              <ToastTitle style={styles.undoWords}>
                {writeChange(lastChange, words)}
              </ToastTitle>
              <ToastAction onPress={undo}>{words.undo}</ToastAction>
            </View>
          </Toast>
        </ToastViewport>
      )}
    </View>
  )
}

interface ChoiceSettings {
  kinds: readonly NotificationKind[]
  words: NotificationsWords
}

function listChoices(
  notifications: readonly AppNotification[],
  { kinds, words }: ChoiceSettings,
): ScreenChoice[] {
  return [
    { id: ALL, label: words.all },
    {
      id: UNREAD,
      label: words.unread,
      count: listUnreadIds(notifications).length,
    },
    ...kinds,
  ]
}

function writeChange(
  { change, ids }: UndoableChange,
  words: NotificationsWords,
) {
  if (change == 'removed') {
    return words.removed
  }

  if (ids.length == 1) {
    return words.markedRead
  }

  return words.markedAllRead.replace('{count}', String(ids.length))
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
      paddingHorizontal: NOTIFICATION_SIDE_GAP,
    },
    title: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    // A toast keeps room for a close button. This one leaves by itself.
    undoToast: {
      paddingEnd: design.buttonPaddingSmall,
    },
    undo: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    undoWords: {
      flex: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
