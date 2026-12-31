// The workings of the list of notifications: the days, which row is open and what
// was answered. How it looks is in notification-rows.tsx.
import { type ReactElement, type ReactNode, useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { useLocale } from '../../design/locale'
import {
  type AppNotification,
  countDaysAgo,
  groupNotifications,
  type NotificationGroup,
  waitsForAnswer,
  writeNotificationDay,
} from '../notifications-rules'
import type { AnswerNotification } from '../notifications-screen/row'
import {
  type NotificationsWords,
  useNotificationsWords,
} from '../notifications-screen/words'

export interface NotificationSection extends NotificationGroup {
  data: AppNotification[]
}

export interface NotificationRowsProps {
  notifications: readonly AppNotification[]
  // Decides what is today and yesterday. The list never reads the clock.
  now: Date
  // 'all', 'unread' or the id of a kind.
  filter?: string
  // True until the notifications have arrived.
  waiting?: boolean
  offline?: boolean
  locale?: string | undefined
  words?: Partial<NotificationsWords> | undefined
  // Stands over the rows and scrolls with them.
  header?: ReactElement | undefined
  // Stands where the rows would be when there are none.
  empty?: ReactElement | undefined
  // Stands under the last one, such as a ListFooter that loads more.
  footer?: ReactNode
  bottomInset?: number
  // Keep it outside when the list is taken away for a while.
  memory?: RowMemory
  onOpen: (notificationId: string) => void
  onReadChange?: ((ids: readonly string[], read: boolean) => void) | undefined
  onAnswer?: AnswerNotification | undefined
  onRemove?: ((notificationId: string) => void) | undefined
  style?: StyleProp<ViewStyle>
}

// Which row stands open and which ones were answered here.
export function useRowMemory() {
  const [openRowId, setOpenRowId] = useState<string | null>(null)
  const [answeredIds, setAnsweredIds] = useState<readonly string[]>([])

  return { openRowId, setOpenRowId, answeredIds, setAnsweredIds }
}

export type RowMemory = ReturnType<typeof useRowMemory>

export function useNotificationRows({
  notifications,
  now,
  filter = 'all',
  locale: passedLocale,
  words: passedWords,
  memory: passedMemory,
  onAnswer,
  onRemove,
}: NotificationRowsProps) {
  const words = useNotificationsWords(passedWords)
  const locale = useLocale(passedLocale)
  const ownMemory = useRowMemory()
  const memory = passedMemory ?? ownMemory
  const { openRowId, setOpenRowId, answeredIds, setAnsweredIds } = memory

  const sections = groupNotifications(notifications, {
    filter,
    answeredIds,
  }).map(function readSection(group): NotificationSection {
    return { ...group, data: group.notifications }
  })

  function changeOpenRow(notificationId: string, open: boolean) {
    if (open) {
      setOpenRowId(notificationId)
      return
    }

    if (openRowId == notificationId) {
      setOpenRowId(null)
    }
  }

  function remove({ id }: AppNotification) {
    setOpenRowId(null)
    onRemove?.(id)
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

  // Only what waits stands apart from its day.
  function writeRowDay(item: AppNotification, section: NotificationSection) {
    if (section.day == null && countDaysAgo(item.at, now) > 0) {
      return writeDay(item.at)
    }

    return null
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

  return {
    words,
    locale,
    sections,
    openRowId,
    changeOpenRow,
    remove,
    answer,
    writeRowDay,
    nameSection,
  }
}

export function readNotificationId({ id }: AppNotification) {
  return id
}
