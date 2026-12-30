import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  SectionList,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Skeleton } from '../feedback/skeleton'
import {
  Toast,
  ToastAction,
  ToastTitle,
  ToastViewport,
} from '../feedback/toast'
import { useRightToLeft } from '../hooks/use-right-to-left'
import type { ScreenAnswer } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { bellScene } from '../illustrations/illustration-bell'
import { Text } from '../words-and-labels/text'
import {
  type AppNotification,
  countDaysAgo,
  filterNotifications,
  groupNotifications,
  listUnreadIds,
  type NotificationGroup,
  type NotificationKind,
  waitsForAnswer,
  writeNotificationDay,
} from './notifications-rules'
import {
  type AnswerNotification,
  NOTIFICATION_SIDE_GAP,
  NOTIFICATION_SIGN_SIDE,
  NotificationRow,
} from './notifications-screen-row'
import {
  englishNotificationsScreenWords,
  type NotificationsWords,
} from './notifications-screen-words'
import { LoadFailed, OrderPicture } from './order-screen-parts'
import { ScreenButton } from './screen-button'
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

interface NotificationSection extends NotificationGroup {
  data: AppNotification[]
}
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
  locale: passedLocale,
  words: passedWords,
  insets = NO_INSETS,
  style,
}: NotificationsScreenProps) {
  const styles = useStyles(createStyles)
  const words = useWords(
    'notificationsScreen',
    englishNotificationsScreenWords,
    passedWords,
  )
  const locale = useLocale(passedLocale)
  const [filter, setFilter] = useState(defaultFilter)
  const [openRowId, setOpenRowId] = useState<string | null>(null)
  const [answeredIds, setAnsweredIds] = useState<readonly string[]>([])
  const [lastChange, setLastChange] = useState<UndoableChange | null>(null)

  const shownNotifications = filterNotifications(notifications, filter)
  const unreadIds = listUnreadIds(shownNotifications)
  const isOffline = status == 'offline'

  const sections = groupNotifications(notifications, {
    filter,
    answeredIds,
  }).map(function readSection(group): NotificationSection {
    return { ...group, data: group.notifications }
  })

  // Only what really left the list was removed.
  const isUndoShown =
    lastChange != null &&
    (lastChange.change == 'read' ||
      notifications.every(function isAnother({ id }) {
        return lastChange.ids.includes(id) == false
      }))

  function changeOpenRow(notificationId: string, open: boolean) {
    if (open) {
      setOpenRowId(notificationId)
      return
    }

    if (openRowId == notificationId) {
      setOpenRowId(null)
    }
  }

  function markAllRead() {
    onReadChange?.(unreadIds, true)
    setLastChange({ change: 'read', ids: unreadIds })
  }

  function remove({ id }: AppNotification) {
    setOpenRowId(null)
    onRemove?.(id)

    if (onUndoRemove != null) {
      setLastChange({ change: 'removed', ids: [id] })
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

  function answer(notificationId: string, actionId: string) {
    setAnsweredIds([...answeredIds, notificationId])

    return onAnswer?.(notificationId, actionId)
  }

  function writeDay(day: Date) {
    return writeNotificationDay(day, {
      now,
      locale,
      today: words.today,
      yesterday: words.yesterday,
    })
  }

  function showRow({
    item,
    section,
  }: {
    item: AppNotification
    section: NotificationSection
  }) {
    let dayWords: string | null = null

    // Only what waits stands apart from its day.
    if (section.day == null && countDaysAgo(item.at, now) > 0) {
      dayWords = writeDay(item.at)
    }

    return (
      <NotificationRow
        dayWords={dayWords}
        locale={locale}
        notification={item}
        offline={isOffline}
        open={openRowId == item.id}
        words={words}
        onAnswer={onAnswer && answer}
        onOpenChange={changeOpenRow}
        onPress={onOpen}
        onReadChange={onReadChange}
        onRemove={onRemove && remove}
      />
    )
  }

  function showSectionTitle({ section }: { section: NotificationSection }) {
    return (
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          {nameSection(section)}
        </Text>
      </View>
    )
  }

  function nameSection({ day, data }: NotificationSection) {
    if (day != null) {
      return writeDay(day)
    }

    if (data.some(waitsForAnswer)) {
      return words.waiting
    }

    return words.allAnswered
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

  return (
    <View style={[styles.screen, { paddingTop: insets.top }, style]}>
      <View style={styles.bar}>
        {onBack != null && (
          <BarButton icon="back" label={words.back} onPress={onBack} />
        )}

        <View style={styles.barEnd}>
          {onReadChange != null &&
            unreadIds.length > 0 &&
            status != 'loading' && (
              <MarkAllButton label={words.markAllRead} onPress={markAllRead} />
            )}
          {onSettings != null && (
            <BarButton
              icon="settings"
              label={words.settings}
              onPress={onSettings}
            />
          )}
        </View>
      </View>

      {status == 'loading' && (
        <View style={styles.list}>
          {header}
          <LoadingRows label={words.loadingNotifications} />
        </View>
      )}

      {status != 'loading' && (
        <SectionList
          ListEmptyComponent={
            <EmptyNote
              filter={filter}
              hasNotifications={hasNotifications}
              kinds={kinds}
              words={words}
              onShowAll={function showAll() {
                setFilter(ALL)
              }}
            />
          }
          ListFooterComponent={<View>{footer}</View>}
          ListHeaderComponent={header}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          initialNumToRender={ROWS_ON_ONE_SCREEN}
          keyExtractor={readId}
          renderItem={showRow}
          renderSectionHeader={showSectionTitle}
          sections={sections}
          stickySectionHeadersEnabled={false}
          style={styles.list}
        />
      )}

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

function readId({ id }: AppNotification) {
  return id
}

interface MarkAllButtonProps {
  label: string
  onPress: () => void
}

function MarkAllButton({ label, onPress }: MarkAllButtonProps) {
  const styles = useStyles(createStyles)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.markAll, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLook}
      onPress={onPress}
    >
      <Text style={styles.markAllWords}>{label}</Text>
    </Pressable>
  )
}

interface BarButtonProps {
  icon: 'back' | 'settings'
  label: string
  onPress: () => void
}

function BarButton({ icon, label, onPress }: BarButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  let iconName: IconName = 'settings'

  if (icon == 'back') {
    iconName = 'chevron-left'
  }

  if (icon == 'back' && isRightToLeft) {
    iconName = 'chevron-right'
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.barButton, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLook}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={24} name={iconName} width={24} />
    </Pressable>
  )
}

interface EmptyNoteProps {
  filter: string
  hasNotifications: boolean
  kinds: readonly NotificationKind[]
  words: NotificationsWords
  onShowAll: () => void
}

function EmptyNote({
  filter,
  hasNotifications,
  kinds,
  words,
  onShowAll,
}: EmptyNoteProps) {
  const styles = useStyles(createStyles)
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
    <View style={styles.empty}>
      <OrderPicture scene={bellScene} />
      <View style={styles.emptyWords}>
        <Text accessibilityRole="header" style={styles.emptyTitle}>
          {title}
        </Text>
        <Text style={styles.emptyLine}>{line}</Text>
      </View>
      {hasNotifications && (
        <ScreenButton
          label={words.showAll}
          variant="outline"
          onPress={onShowAll}
        />
      )}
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
            <Skeleton entrance="none" style={styles.loadingSign} />
            <View style={styles.loadingWords}>
              <Skeleton
                entrance="none"
                style={[styles.loadingTitle, { width }]}
              />
              <Skeleton entrance="none" style={styles.loadingTime} />
            </View>
          </View>
        )
      })}
    </View>
  )
}

const ROWS_ON_ONE_SCREEN = 12
const TOUCH_SIDE = 44
const LOADING_WIDTHS = [218, 174, 236, 196, 152, 226, 182] as const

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
    barEnd: {
      flexDirection: 'row',
      alignItems: 'center',
      marginStart: 'auto',
    },
    barButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    markAll: {
      minHeight: TOUCH_SIDE,
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    markAllWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
    pressed: {
      opacity: 0.6,
    },
    list: {
      flex: 1,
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
    section: {
      paddingTop: 22,
      paddingBottom: 4,
      paddingHorizontal: NOTIFICATION_SIDE_GAP,
    },
    sectionTitle: {
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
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
    loadingRow: {
      flexDirection: 'row',
      gap: 14,
      paddingVertical: 14,
      paddingHorizontal: NOTIFICATION_SIDE_GAP,
    },
    loadingSign: {
      width: NOTIFICATION_SIGN_SIDE,
      height: NOTIFICATION_SIGN_SIDE,
      borderRadius: NOTIFICATION_SIGN_SIDE / 2,
    },
    loadingWords: {
      flex: 1,
      gap: 9,
      paddingTop: 5,
    },
    loadingTitle: {
      maxWidth: '100%',
      height: 13,
    },
    loadingTime: {
      width: 64,
      height: 11,
    },
  })

  return styles
}

prepareStyles(createStyles)
