import { useState } from 'react'
import {
  type AppNotification,
  type NotificationKind,
  NotificationsScreen,
  type NotificationsWords,
} from 'touchmade/notifications-screen'
import type { ScreenAnswer } from 'touchmade/parts/use-screen-send'

import copy from '@/components/screens/notifications-screen/words.json'

import { exampleApp } from './example-app'

interface NotificationsExampleProps {
  defaultFilter?: string
  status?: 'ready' | 'offline'
  allRead?: boolean
  words?: Partial<NotificationsWords>
  // Asked before an answer counts. Every one works without it.
  onAnswer?: (
    notificationId: string,
    actionId: string,
  ) => ScreenAnswer | Promise<ScreenAnswer>
}

const { notifications: words, people } = copy

export const exampleNow = new Date(copy.now)

export const exampleKinds: NotificationKind[] = [
  { id: 'orders', label: copy.kinds.orders },
  { id: 'kiln', label: copy.kinds.kiln },
  { id: 'team', label: copy.kinds.team },
  { id: 'market', label: copy.kinds.market },
]

export const exampleNotifications: AppNotification[] = [
  {
    id: 'shift',
    title: words.shift.title,
    line: words.shift.line,
    at: new Date(2027, 2, 11, 18, 2),
    read: false,
    kind: 'team',
    person: { name: people.omer },
    actions: [
      {
        id: 'yes',
        label: words.shift.yes,
        answered: words.shift.yesAnswered,
      },
      { id: 'no', label: words.shift.no, answered: words.shift.noAnswered },
    ],
  },
  {
    id: 'table',
    title: words.table.title,
    line: words.table.line,
    at: new Date(2027, 2, 9, 12, 45),
    read: true,
    kind: 'market',
    person: { name: people.maya },
    actions: [
      {
        id: 'yes',
        label: words.table.yes,
        answered: words.table.yesAnswered,
      },
      { id: 'no', label: words.table.no, answered: words.table.noAnswered },
    ],
  },
  {
    id: 'bowls',
    title: words.bowls.title,
    line: words.bowls.line,
    at: new Date(2027, 2, 12, 9, 12),
    read: false,
    kind: 'orders',
    icon: 'bag',
  },
  {
    id: 'cool',
    title: words.cool.title,
    line: words.cool.line,
    at: new Date(2027, 2, 12, 7, 40),
    read: false,
    kind: 'kiln',
    icon: 'flame',
  },
  {
    id: 'comment',
    title: words.comment.title,
    line: words.comment.line,
    at: new Date(2027, 2, 11, 20, 31),
    read: false,
    kind: 'team',
    person: { name: people.ines },
  },
  {
    id: 'paid',
    title: words.paid.title,
    line: words.paid.line,
    at: new Date(2027, 2, 11, 11, 5),
    read: true,
    kind: 'orders',
    icon: 'card',
  },
  {
    id: 'hot',
    title: words.hot.title,
    line: words.hot.line,
    at: new Date(2027, 2, 10, 22, 16),
    read: true,
    kind: 'kiln',
    icon: 'flame',
  },
  {
    id: 'photo',
    title: words.photo.title,
    at: new Date(2027, 2, 8, 17, 20),
    read: true,
    kind: 'team',
    person: { name: people.jonas },
  },
  {
    id: 'clay',
    title: words.clay.title,
    line: words.clay.line,
    at: new Date(2027, 1, 26, 10, 48),
    read: true,
    kind: 'orders',
    icon: 'car',
  },
]

export const readNotifications = exampleNotifications.map(
  function markRead(notification) {
    return { ...notification, read: true }
  },
)

function pickFirstNotifications(allRead: boolean) {
  if (allRead) {
    return readNotifications
  }

  return exampleNotifications
}

// A list that keeps what people do with it.
export function useExampleNotifications({
  allRead = false,
  onAnswer = exampleApp.saysYes,
}: Pick<NotificationsExampleProps, 'allRead' | 'onAnswer'> = {}) {
  const [notifications, setNotifications] = useState(function pickFirst() {
    return pickFirstNotifications(allRead)
  })
  const [removedIds, setRemovedIds] = useState<readonly string[]>([])

  const keptNotifications = notifications.filter(function isKept({ id }) {
    return removedIds.includes(id) == false
  })

  function change(ids: readonly string[], changes: Partial<AppNotification>) {
    setNotifications(function changeSome(notificationsBefore) {
      return notificationsBefore.map(function changeOne(notification) {
        if (ids.includes(notification.id)) {
          return { ...notification, ...changes }
        }

        return notification
      })
    })
  }

  function changeRead(ids: readonly string[], read: boolean) {
    change(ids, { read })
  }

  async function answer(notificationId: string, actionId: string) {
    const problem = await onAnswer(notificationId, actionId)

    if (problem == null) {
      change([notificationId], { answer: actionId, read: true })
    }

    return problem
  }

  function remove(notificationId: string) {
    setRemovedIds([...removedIds, notificationId])
  }

  function bringBack(notificationId: string) {
    setRemovedIds(
      removedIds.filter(function isOther(removedId) {
        return removedId != notificationId
      }),
    )
  }

  return {
    notifications: keptNotifications,
    answer,
    changeRead,
    remove,
    bringBack,
  }
}

export function NotificationsExample({
  defaultFilter = 'all',
  status = 'ready',
  words: ownWords,
  ...firstList
}: NotificationsExampleProps) {
  const list = useExampleNotifications(firstList)

  return (
    <NotificationsScreen
      defaultFilter={defaultFilter}
      kinds={exampleKinds}
      notifications={list.notifications}
      now={exampleNow}
      status={status}
      words={ownWords}
      onAnswer={list.answer}
      onOpen={function open(notificationId) {
        list.changeRead([notificationId], true)
      }}
      onReadChange={list.changeRead}
      onRemove={list.remove}
      onSettings={exampleApp.opensAnotherScreen}
      onUndoRemove={list.bringBack}
    />
  )
}
