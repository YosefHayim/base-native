import { StyleSheet, View } from 'react-native'
import type { ConversationMessage } from 'touchmade/conversation-screen'
import type { InboxConversation } from 'touchmade/inbox-screen'

import inbox from '@/copy/inbox-screen.json'
import profile from '@/copy/profile-screen.json'
import { NoaInHerStudio, YouAtHome } from '@/docs/call-pictures-example'
import { BowlPicture } from '@/docs/shop-pictures'

import copy from './messages.json'

// Everything that a server would send. Replace this file with your own.
export interface Person {
  id: string
  name: string
  isGroup: boolean
  userName?: string | undefined
  line: string
  // What this person writes back, one after the other.
  answers: readonly string[]
}

export interface Chat {
  person: Person
  // The oldest first.
  messages: readonly ConversationMessage[]
  // As the inbox shows it: 09:12 today, and Tue before that.
  time: string
  unreadCount: number
  // Where the conversation opens.
  firstUnreadId?: string | undefined
  isPinned: boolean
  isMuted: boolean
  isArchived: boolean
  typingNames: readonly string[]
  draft: string
}

export const messagesWords = copy.words
export const today = copy.today
export const newTime = copy.newTime
export const exampleFile = copy.file

export const NOA = 'noa'

const onlineIds = [NOA, 'maya']

export const firstChats: readonly Chat[] = copy.people.map(
  function createChat(person): Chat {
    const row = inbox.conversations.find(function isTheirs({ id }) {
      return id == person.id
    })

    return {
      person: {
        ...person,
        name: row?.name ?? person.id,
        isGroup: row?.group == true,
      },
      messages: person.messages.map(markOwnAsRead),
      time: row?.time ?? copy.newTime,
      unreadCount: person.unreadCount,
      isPinned: row?.pinned == true,
      isMuted: row?.muted == true,
      isArchived: false,
      typingNames: row?.typingNames ?? [],
      draft: row?.draft ?? '',
    }
  },
)

type WrittenLine = Omit<ConversationMessage, 'status'>

function markOwnAsRead(message: WrittenLine): ConversationMessage {
  if (message.mine) {
    return { ...message, status: 'read' }
  }

  return message
}

export function listNumbers(personId: string) {
  if (personId == NOA) {
    return profile.numbers
  }

  return []
}

export function readPresence(personId: string) {
  if (onlineIds.includes(personId)) {
    return 'online'
  }

  return undefined
}

export function writeInboxRow(chat: Chat): InboxConversation {
  const { person, messages, typingNames, draft } = chat
  const newestMessage = messages.at(-1)

  return {
    id: person.id,
    name: person.name,
    group: person.isGroup,
    presence: readPresence(person.id),
    lastMessage: newestMessage?.text ?? '',
    lastAuthor: newestMessage?.author,
    mine: newestMessage?.mine,
    time: chat.time,
    unreadCount: chat.unreadCount,
    pinned: chat.isPinned,
    muted: chat.isMuted,
    typingNames,
    draft,
  }
}

// Only Noa turns her camera on.
export function showTheirCamera(personId: string) {
  if (personId == NOA) {
    return <NoaInHerStudio />
  }

  return undefined
}

export const yourCamera = <YouAtHome />
// What the camera at the back of your phone sees.
export const yourTable = <BowlPicture />

export function SentPhoto() {
  return (
    <View style={looks.photo}>
      <BowlPicture />
    </View>
  )
}

const looks = StyleSheet.create({
  photo: {
    width: 200,
    height: 200,
    overflow: 'hidden',
    borderRadius: 14,
  },
})
