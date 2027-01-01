import type { ConversationMessage } from 'touchmade/conversation-screen'
import type { InboxConversation } from 'touchmade/inbox-screen'
import { readMessageWords } from 'touchmade/parts/conversation-lines'
import type { DrawnPerson } from 'touchmade/people-description'

import inbox from '@/components/screens/inbox-screen/words.json'
import profile from '@/components/screens/profile-screen/words.json'
import {
  NoaInHerStudio,
  YouAtHome,
} from '@/docs/example-apps/call-pictures-example'
import { facesByName } from '@/docs/example-apps/example-people'
import { BowlPicture } from '@/docs/example-apps/shop-pictures'

import { type SentFile, splitIntoPages } from './file-rules'
import copy from './messages.json'

// Everything that a server would send. Replace this file with your own.
export interface Person {
  id: string
  name: string
  isGroup: boolean
  // How their drawn face looks. Without it, the name gives one.
  face?: Partial<DrawnPerson> | undefined
  userName?: string | undefined
  line: string
  // Who is in a group, besides you.
  memberIds?: readonly string[] | undefined
  // What this person writes back, one after the other.
  answers: readonly string[]
}

export interface ChatMessage extends ConversationMessage {
  files?: readonly SentFile[] | undefined
}

export interface Chat {
  person: Person
  // The oldest first.
  messages: readonly ChatMessage[]
  // As the inbox shows it: 09:12 today, and Tue before that.
  time: string
  unreadCount: number
  // Where the conversation opens.
  firstUnreadId?: string | undefined
  isPinned: boolean
  isMuted: boolean
  isArchived: boolean
  isBlocked: boolean
  isReported: boolean
  typingNames: readonly string[]
  draft: string
}

export const messagesWords = copy.words
export const pictureWords = copy.pictureLabels
export const fileProblemWords = copy.fileProblems
export const cameraProblemWords = copy.cameraProblems
export const microphoneProblemWords = copy.microphoneProblems
export const dictationProblemWords = copy.dictationProblems
export const today = copy.today
export const newTime = copy.newTime
export const exampleFiles = copy.exampleFiles

export const reportReasons = copy.reportReasons
export const answersTo = copy.answersTo

export const NOA = 'noa'

// What was sent before you came. The app draws these photos itself.
const drawnFiles: readonly SentFile[] = [
  {
    id: 'blue-bowl',
    kind: 'photo',
    name: 'blue-bowl.jpg',
    ending: 'jpg',
    byteCount: 1258291,
    address: '',
    drawing: 'bowl',
  },
  {
    id: 'tall-vase',
    kind: 'photo',
    name: 'tall-vase.jpg',
    ending: 'jpg',
    byteCount: 986214,
    address: '',
    drawing: 'vase',
  },
  {
    id: 'apron',
    kind: 'photo',
    name: 'apron.jpg',
    ending: 'jpg',
    byteCount: 731402,
    address: '',
    drawing: 'apron',
  },
  {
    id: 'glaze-list',
    kind: 'text',
    name: copy.exampleFiles.file.name,
    ending: 'txt',
    byteCount: copy.exampleFiles.file.size,
    address: '',
    ...splitIntoPages(copy.exampleFiles.file.text),
  },
]

const onlineIds = [NOA, 'maya']

export const firstChats: readonly Chat[] = copy.people.map(
  function createChat(person): Chat {
    const row = inbox.conversations.find(function isTheirs({ id }) {
      return id == person.id
    })

    const name = row?.name ?? person.id

    return {
      person: {
        ...person,
        name,
        isGroup: row?.group == true,
        face: facesByName[name],
      },
      messages: person.messages.map(readMessage),
      time: row?.time ?? copy.newTime,
      unreadCount: person.unreadCount,
      isPinned: row?.pinned == true,
      isMuted: row?.muted == true,
      isArchived: false,
      isBlocked: false,
      isReported: false,
      typingNames: row?.typingNames ?? [],
      draft: row?.draft ?? '',
    }
  },
)

interface WrittenLine extends Omit<ConversationMessage, 'status'> {
  sharedFiles?: readonly string[] | undefined
}

function readMessage({ sharedFiles, ...message }: WrittenLine): ChatMessage {
  const files = drawnFiles.filter(function isShared({ id }) {
    return sharedFiles?.includes(id) == true
  })

  return {
    ...message,
    ...(message.author != null && { person: facesByName[message.author] }),
    ...(files.length > 0 && { files }),
    ...(message.mine && { status: 'read' }),
  }
}

export function listNumbers(personId: string) {
  if (personId == NOA) {
    return profile.numbers
  }

  return []
}

export function readPresence(personId: string): 'online' | undefined {
  if (onlineIds.includes(personId)) {
    return 'online'
  }

  return undefined
}

export function writeInboxRow(chat: Chat): InboxConversation {
  const { person, messages, typingNames, draft } = chat
  const newestMessage = messages.at(-1)
  let lastMessage = ''

  if (newestMessage != null) {
    lastMessage = readMessageWords(newestMessage)
  }

  return {
    id: person.id,
    name: person.name,
    person: person.face,
    group: person.isGroup,
    presence: readPresence(person.id),
    lastMessage,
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
export function showTheirCamera(personId: string, isTalking: boolean) {
  if (personId == NOA) {
    return <NoaInHerStudio isTalking={isTalking} />
  }

  return undefined
}

export const yourCamera = <YouAtHome />
// What the camera at the back of your phone sees.
export const yourTable = <BowlPicture />
