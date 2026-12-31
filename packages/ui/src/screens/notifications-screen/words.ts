import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    notificationsScreen: NotificationsWords
  }
}

// Words in braces become the real title or number.
export interface NotificationsWords
  extends Pick<SharedWords, 'back' | 'today' | 'tryAgain' | 'undo'> {
  title: string
  settings: string
  markAllRead: string
  // Beside Undo.
  markedRead: string
  markedAllRead: string
  removed: string
  filters: string
  all: string
  unread: string
  // Over what needs an answer, and once everything there has one.
  waiting: string
  allAnswered: string
  yesterday: string
  markRead: string
  markUnread: string
  remove: string
  // The spoken name of the three dots of a row.
  more: string
  loadingNotifications: string
  offline: string
  offlineWaiting: string
  emptyTitle: string
  emptyLine: string
  allReadTitle: string
  allReadLine: string
  nothingHereTitle: string
  nothingHereLine: string
  showAll: string
  failedTitle: string
  failedLine: string
  failed: string
  answerFailed: string
}

export const englishNotificationsScreenWords = {
  title: 'Notifications',
  markAllRead: 'Mark all read',
  markedRead: 'Marked as read',
  markedAllRead: '{count} marked as read',
  removed: 'Removed',
  all: 'All',
  unread: 'Unread',
  waiting: 'Waiting for you',
  allAnswered: 'You answered everyone',
  yesterday: 'Yesterday',
  markRead: 'Read',
  markUnread: 'Unread',
  remove: 'Remove',
  offline: "You're offline. New ones come when you're back.",
  offlineWaiting: "You're offline. You can answer when you're back.",
  emptyTitle: 'Nothing yet',
  emptyLine: 'When something happens, you find it here.',
  allReadTitle: 'You have read everything',
  allReadLine: 'What comes next stands here first.',
  nothingHereTitle: 'Nothing about “{kind}”',
  nothingHereLine: 'Something else may be waiting for you.',
  showAll: 'Show all',
  failedTitle: "Your notifications didn't load",
  failedLine: 'Check your connection and try again.',
  failed: "That didn't work. Check your connection and try again.",
  answerFailed: "Your answer didn't go through. Try again.",
  // Only heard, with a screen reader.
  settings: 'Notification settings',
  filters: 'What to show',
  more: 'More for: {title}',
  loadingNotifications: 'Loading your notifications',
}

// The words of the screen and of each of its areas.
export function useNotificationsWords(
  passedWords: Partial<NotificationsWords> | undefined,
) {
  return useWords(
    'notificationsScreen',
    englishNotificationsScreenWords,
    passedWords,
  )
}
