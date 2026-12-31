import { describe, expect, test } from 'vitest'

import {
  type AppNotification,
  countDaysAgo,
  findAnswer,
  groupNotifications,
  listUnreadIds,
  writeNotificationDay,
} from '../notifications-rules'

const swap: AppNotification = {
  id: 'swap',
  title: 'Omer asks you to swap shifts',
  at: new Date(2027, 2, 8, 18, 2),
  read: true,
  kind: 'team',
  actions: [
    { id: 'yes', label: 'Swap', answered: 'You take Friday' },
    { id: 'no', label: 'No', answered: 'You said no' },
  ],
}

const order: AppNotification = {
  id: 'order',
  title: 'A new order',
  at: new Date(2027, 2, 10, 9, 12),
  read: false,
  kind: 'orders',
}

const comment: AppNotification = {
  id: 'comment',
  title: 'Lena wrote a comment',
  at: new Date(2027, 2, 9, 23, 50),
  read: false,
  kind: 'team',
}

const payment: AppNotification = {
  id: 'payment',
  title: 'You were paid',
  at: new Date(2027, 2, 9, 8, 30),
  read: true,
  kind: 'orders',
}

const all = [payment, swap, order, comment]

const inEnglish = {
  now: new Date(2027, 2, 10, 9, 30),
  locale: 'en-GB',
  today: 'Today',
  yesterday: 'Yesterday',
}

function listGroups(notifications: readonly AppNotification[], filter: string) {
  const groups = groupNotifications(notifications, { filter, answeredIds: [] })

  return groups.map(function readIds(group) {
    return group.notifications.map(function readId({ id }) {
      return id
    })
  })
}

function putsWhatWaitsBeforeTheNews() {
  expect(listGroups(all, 'all')).toEqual([
    ['swap'],
    ['order'],
    ['comment', 'payment'],
  ])
}

function keepsAnAnsweredOneInItsPlace() {
  const answered = [order, { ...swap, answer: 'yes' }]
  const groups = groupNotifications(answered, {
    filter: 'all',
    answeredIds: ['swap'],
  })

  expect(groups[0]?.day).toBeNull()
  expect(groups[0]?.notifications[0]?.id).toBe('swap')
}

function putsAnOldAnswerBackIntoItsDay() {
  expect(listGroups([order, { ...swap, answer: 'yes' }], 'all')).toEqual([
    ['order'],
    ['swap'],
  ])
}

function showsOneKind() {
  expect(listGroups(all, 'orders')).toEqual([['order'], ['payment']])
}

function showsWhatIsUnread() {
  expect(listGroups(all, 'unread')).toEqual([['order'], ['comment']])
  expect(listUnreadIds(all)).toEqual(['order', 'comment'])
}

function saysWhatWasAnswered() {
  expect(findAnswer(swap)).toBeUndefined()
  expect(findAnswer({ ...swap, answer: 'no' })?.answered).toBe('You said no')
}

function countsDatesAndNotHours() {
  const justAfterMidnight = new Date(2027, 2, 10, 0, 10)

  expect(countDaysAgo(new Date(2027, 2, 9, 23, 50), justAfterMidnight)).toBe(1)
  expect(countDaysAgo(new Date(2027, 2, 10, 0, 5), justAfterMidnight)).toBe(0)
}

function namesTheDays() {
  function write(day: Date) {
    return writeNotificationDay(day, inEnglish)
  }

  expect(write(new Date(2027, 2, 10, 7))).toBe('Today')
  expect(write(new Date(2027, 2, 11, 0, 1))).toBe('Today')
  expect(write(new Date(2027, 2, 9, 7))).toBe('Yesterday')
  expect(write(new Date(2027, 2, 4, 7))).toBe('Thursday')
  expect(write(new Date(2027, 2, 3, 7))).toBe('3 March')
  expect(write(new Date(2026, 11, 24, 7))).toBe('24 December 2026')
}

describe('a list of notifications', function describeNotifications() {
  test('what waits for an answer comes first', putsWhatWaitsBeforeTheNews)
  test('an answered one stays while you look', keepsAnAnsweredOneInItsPlace)
  test('later it stands with its day', putsAnOldAnswerBackIntoItsDay)
  test('a filter shows one kind', showsOneKind)
  test('a filter shows what is unread', showsWhatIsUnread)
  test('an answer has its own sentence', saysWhatWasAnswered)
  test('ten to twelve is yesterday after midnight', countsDatesAndNotHours)
  test('a day a week ago is a date', namesTheDays)
})
