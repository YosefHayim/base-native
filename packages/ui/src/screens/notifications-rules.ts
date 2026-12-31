import { MILLISECONDS_IN_DAY } from '../dates-and-times/time-units'
import type { IconName } from '../icons/icon/icon'

export interface NotificationPerson {
  name: string
  photo?: string | undefined
}

export interface NotificationAction {
  id: string
  // On the button, such as Swap.
  label: string
  // Stands there afterwards, such as "You take Friday".
  answered: string
}

export interface AppNotification {
  id: string
  title: string
  line?: string | undefined
  at: Date
  read: boolean
  // The id of one of the kinds.
  kind?: string | undefined
  // Whose face stands before it. Without a person it is the icon.
  person?: NotificationPerson | undefined
  icon?: IconName | undefined
  // With actions it waits for an answer, and stands first until it has one.
  actions?: readonly NotificationAction[] | undefined
  // The id of the action that was chosen.
  answer?: string | undefined
}

export interface NotificationKind {
  id: string
  label: string
}

export interface NotificationGroup {
  id: string
  // Without a day, these wait for an answer.
  day: Date | null
  notifications: AppNotification[]
}

interface GroupSettings {
  // 'all', 'unread' or the id of a kind.
  filter: string
  // Answered since the screen opened. They stay where the finger is.
  answeredIds: readonly string[]
}

const WAITING_GROUP_ID = 'waiting'

export function waitsForAnswer({ actions, answer }: AppNotification) {
  return actions != null && actions.length > 0 && answer == null
}

export function findAnswer({ actions = [], answer }: AppNotification) {
  return actions.find(function isChosen({ id }) {
    return id == answer
  })
}

export function filterNotifications(
  notifications: readonly AppNotification[],
  filter: string,
) {
  return notifications.filter(function isShown({ read, kind }) {
    switch (filter) {
      case 'all':
        return true

      case 'unread':
        return read == false

      default:
        return kind == filter
    }
  })
}

export function listUnreadIds(notifications: readonly AppNotification[]) {
  return notifications
    .filter(function isUnread({ read }) {
      return read == false
    })
    .map(function readId({ id }) {
      return id
    })
}

// What needs an answer comes first, so news never pushes it out of sight. The
// rest follows by day, the newest first.
export function groupNotifications(
  notifications: readonly AppNotification[],
  { filter, answeredIds }: GroupSettings,
): NotificationGroup[] {
  const newestFirst = filterNotifications(notifications, filter).sort(
    function compareTimes(first, second) {
      return second.at.getTime() - first.at.getTime()
    },
  )

  const waitingGroup: NotificationGroup = {
    id: WAITING_GROUP_ID,
    day: null,
    notifications: [],
  }
  const dayGroups: NotificationGroup[] = []

  for (const notification of newestFirst) {
    if (waitsForAnswer(notification) || answeredIds.includes(notification.id)) {
      waitingGroup.notifications.push(notification)
      continue
    }

    const dayId = writeDayId(notification.at)
    const lastGroup = dayGroups.at(-1)

    if (lastGroup?.id == dayId) {
      lastGroup.notifications.push(notification)
      continue
    }

    dayGroups.push({
      id: dayId,
      day: notification.at,
      notifications: [notification],
    })
  }

  if (waitingGroup.notifications.length == 0) {
    return dayGroups
  }

  return [waitingGroup, ...dayGroups]
}

function writeDayId(day: Date) {
  return `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`
}

// Counted in dates and not in hours: at 00:10, ten to twelve was yesterday.
// UTC days all have 24 hours, also when the clocks change.
export function countDaysAgo(day: Date, now: Date) {
  const dayStart = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())
  const todayStart = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())

  return (todayStart - dayStart) / MILLISECONDS_IN_DAY
}

interface DayWriting {
  now: Date
  locale: string | undefined
  today: string
  yesterday: string
}

export function writeNotificationDay(
  day: Date,
  { now, locale, today, yesterday }: DayWriting,
) {
  const daysAgo = countDaysAgo(day, now)

  // The clock of a server can be a little ahead of the phone.
  if (daysAgo <= 0) {
    return today
  }

  if (daysAgo == 1) {
    return yesterday
  }

  // A week ago has the same name as today, so from there on it is a date.
  if (daysAgo < 7) {
    return day.toLocaleDateString(locale, { weekday: 'long' })
  }

  if (day.getFullYear() == now.getFullYear()) {
    return day.toLocaleDateString(locale, { day: 'numeric', month: 'long' })
  }

  return day.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function writeNotificationTime(at: Date, locale: string | undefined) {
  return at.toLocaleTimeString(locale, { timeStyle: 'short' })
}
