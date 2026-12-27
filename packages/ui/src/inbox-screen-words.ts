export interface InboxWords {
  back: string
  title: string
  compose: string
  search: string
  clearSearch: string
  cancelSearch: string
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
  undo: string
  loading: string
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
  retry: string
  stillFailed: string
}

export const englishInboxWords: InboxWords = {
  back: 'Back',
  title: 'Messages',
  compose: 'New message',
  search: 'Search',
  clearSearch: 'Clear search',
  cancelSearch: 'Cancel',
  unread: function writeUnread(count) {
    return `Unread ${count}`
  },
  waitedLongest: function writeWaitedLongest(name) {
    return `${name} has waited longest`
  },
  allRead: "You're all caught up",
  you: 'You:',
  draft: 'Draft',
  notSent: 'Not sent',
  typing: writeTyping,
  unreadMessages: function writeUnreadMessages(count) {
    if (count == 1) {
      return '1 unread message'
    }

    return `${count} unread messages`
  },
  markRead: 'Read',
  markUnread: 'Unread',
  pin: 'Pin',
  unpin: 'Unpin',
  archive: 'Archive',
  more: function writeMore(name) {
    return `More for ${name}`
  },
  archived: function writeArchived(name) {
    return `${name} is archived`
  },
  undo: 'Undo',
  loading: 'Loading your messages',
  offline: "You're offline. New messages come when you're back.",
  emptyTitle: 'No messages yet',
  emptyLine: 'Write to someone and it starts here.',
  nothingFound: function writeNothingFound(search) {
    return `Nothing about “${search}”`
  },
  nothingFoundLine: 'Try a name, or a word from the last message.',
  allReadTitle: "You're all caught up",
  allReadLine: 'Nobody is waiting for an answer.',
  showAll: 'Show everything',
  failedTitle: "Your messages didn't load",
  failedLine: 'They are safe. Only the way here is broken.',
  retry: 'Try again',
  stillFailed: 'Still not working',
}

function writeTyping(names: readonly string[]) {
  const [firstName, secondName] = names

  if (names.length == 1) {
    return `${firstName} is typing`
  }

  if (names.length == 2) {
    return `${firstName} and ${secondName} are typing`
  }

  return `${names.length} people are typing`
}
