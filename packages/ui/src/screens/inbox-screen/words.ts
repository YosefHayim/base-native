import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The words of the screen and of each of its areas.
export function useInboxWords(passedWords: Partial<InboxWords> | undefined) {
  return useWords('inboxScreen', englishInboxScreenWords, passedWords)
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    inboxScreen: InboxWords
  }
}

export interface InboxWords
  extends Pick<
    SharedWords,
    'back' | 'search' | 'clearSearch' | 'cancel' | 'undo' | 'tryAgain'
  > {
  title: string
  compose: string
  // On the button that shows only what is unread.
  unread: (count: number) => string
  // Gets the name of whoever wrote the oldest message nobody answered.
  waitedLongest: (name: string) => string
  allRead: string
  you: string
  draft: string
  notSent: string
  typing: (names: readonly string[]) => string
  unreadMessages: (count: number) => string
  markRead: string
  markUnread: string
  pin: string
  unpin: string
  archive: string
  // The spoken name of the three dots of a row.
  more: (name: string) => string
  archived: (name: string) => string
  loadingMessages: string
  offline: string
  emptyTitle: string
  emptyLine: string
  nothingFound: (search: string) => string
  nothingFoundLine: string
  allReadTitle: string
  allReadLine: string
  showAll: string
  failedTitle: string
  failedLine: string
  stillFailed: string
}

export const englishInboxScreenWords = {
  title: 'Messages',
  compose: 'New message',
  unread: function writeUnread(count: number) {
    return `Unread ${count}`
  },
  waitedLongest: function writeWaitedLongest(name: string) {
    return `${name} has waited longest`
  },
  allRead: "You're all caught up",
  you: 'You:',
  draft: 'Draft',
  notSent: 'Not sent',
  typing: function writeTyping(names: readonly string[]) {
    const [firstName, secondName] = names

    if (names.length == 1) {
      return `${firstName} is typing`
    }

    if (names.length == 2) {
      return `${firstName} and ${secondName} are typing`
    }

    return `${names.length} people are typing`
  },
  markRead: 'Read',
  markUnread: 'Unread',
  pin: 'Pin',
  unpin: 'Unpin',
  archive: 'Archive',
  archived: function writeArchived(name: string) {
    return `${name} is archived`
  },
  loadingMessages: 'Loading your messages',
  offline: "You're offline. New messages come when you're back.",
  emptyTitle: 'No messages yet',
  emptyLine: 'Write to someone and it starts here.',
  nothingFound: function writeNothingFound(search: string) {
    return `Nothing about “${search}”`
  },
  nothingFoundLine: 'Try a name, or a word from the last message.',
  allReadTitle: "You're all caught up",
  allReadLine: 'Nobody is waiting for an answer.',
  showAll: 'Show everything',
  failedTitle: "Your messages didn't load",
  failedLine: 'They are safe. Only the way here is broken.',
  stillFailed: 'Still not working',
  // Only heard, with a screen reader.
  unreadMessages: function writeUnreadMessages(count: number) {
    if (count == 1) {
      return '1 unread message'
    }

    return `${count} unread messages`
  },
  more: function writeMore(name: string) {
    return `More for ${name}`
  },
}
