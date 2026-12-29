import type { DrawnPerson } from '../people/people-description'

export interface InboxConversation {
  id: string
  // The person, or the name of the group.
  name: string
  photo?: string | undefined
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
  group?: boolean | undefined
  presence?: 'online' | 'busy' | 'away' | 'offline' | undefined
  lastMessage: string
  // Who wrote the last message in a group.
  lastAuthor?: string | undefined
  // Whether you wrote the last message.
  mine?: boolean | undefined
  status?: 'sent' | 'failed' | undefined
  // As it should stand there, such as 09:12 or Mon.
  time: string
  unreadCount?: number | undefined
  pinned?: boolean | undefined
  muted?: boolean | undefined
  // Who is typing right now. In a group it can be several people.
  typingNames?: readonly string[] | undefined
  // What you started to write and never sent.
  draft?: string | undefined
}

interface InboxFilter {
  search: string
  isUnreadOnly: boolean
}

export function isUnread(conversation: InboxConversation) {
  return conversation.unreadCount != null && conversation.unreadCount > 0
}

// A muted conversation can wait, so it never counts as waiting.
export function isWaiting(conversation: InboxConversation) {
  return isUnread(conversation) && conversation.muted != true
}

// The app sends the newest first, so the last one has waited the longest.
export function findLongestWaiting(
  conversations: readonly InboxConversation[],
) {
  const waitingConversations = conversations.filter(isWaiting)

  return waitingConversations.at(-1)
}

export function arrangeInbox(
  conversations: readonly InboxConversation[],
  { search, isUnreadOnly }: InboxFilter,
) {
  const searchedWords = search.trim().toLowerCase()

  const shownConversations = conversations.filter(
    function isShown(conversation) {
      if (isUnreadOnly && isUnread(conversation) == false) {
        return false
      }

      const name = conversation.name.toLowerCase()
      const lastMessage = conversation.lastMessage.toLowerCase()

      return name.includes(searchedWords) || lastMessage.includes(searchedWords)
    },
  )

  const pinnedConversations = shownConversations.filter(
    function isPinned(conversation) {
      return conversation.pinned == true
    },
  )

  const otherConversations = shownConversations.filter(
    function isNotPinned(conversation) {
      return conversation.pinned != true
    },
  )

  return { pinnedConversations, otherConversations }
}
