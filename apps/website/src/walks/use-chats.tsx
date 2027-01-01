import { useEffect, useRef, useState } from 'react'
import type {
  ConversationMessage,
  WrittenMessage,
} from 'touchmade/conversation-screen'
import { giveReaction } from 'touchmade/reaction-picker'

import { addReactionOfOther, pickSentKind, type SentKind } from './answer-rules'
import type { SentFile } from './file-rules'
import {
  answersTo,
  type Chat,
  type ChatMessage,
  firstChats,
  newTime,
  today,
} from './messages-data'
import { nameFiles } from './sent-files'

const SENT_MILLISECONDS = 700
const READ_MILLISECONDS = 1500
const REACTION_MILLISECONDS = 2000
const TYPING_MILLISECONDS = 2800
const ANSWER_MILLISECONDS = 5000

interface MessagePlace {
  personId: string
  messageId: string
}

interface ChatsQuestion {
  // The conversation that people look at right now.
  shownPersonId: string | null
  onAnswered: (personId: string, answerNumber: number) => void
}

// Keeps every conversation, and lets the others answer. In your app, a server
// does this.
export function useChats({ shownPersonId, onAnswered }: ChatsQuestion) {
  const [chats, setChats] = useState(function readOpenChat() {
    return firstChats.map(function readIfOpen(chat): Chat {
      if (chat.person.id != shownPersonId) {
        return chat
      }

      return { ...chat, unreadCount: 0, typingNames: [] }
    })
  })
  const answerCounts = useRef(new Map<string, number>())
  const messageCount = useRef(0)
  const waits = useRef<ReturnType<typeof setTimeout>[]>([])

  // An answer comes seconds later, when somebody may have gone somewhere else.
  const latest = useRef({ chats, shownPersonId, onAnswered })

  useEffect(function rememberLatest() {
    latest.current = { chats, shownPersonId, onAnswered }
  })

  useEffect(function stopAnswering() {
    const startedWaits = waits.current

    return function stopWaits() {
      for (const wait of startedWaits) {
        clearTimeout(wait)
      }
    }
  }, [])

  function later(milliseconds: number, act: () => void) {
    waits.current.push(setTimeout(act, milliseconds))
  }

  function change(personId: string, changes: Partial<Chat>) {
    setChats(function changeOne(current) {
      return current.map(function changeChat(chat) {
        if (chat.person.id == personId) {
          return { ...chat, ...changes }
        }

        return chat
      })
    })
  }

  // The newest conversation stands first in the inbox.
  function addMessage(
    personId: string,
    message: Omit<ChatMessage, 'id' | 'day' | 'time'>,
  ) {
    messageCount.current += 1

    const messageId = `new-${messageCount.current}`
    const isUnread =
      message.mine != true && latest.current.shownPersonId != personId

    setChats(function moveToTop(current) {
      const chat = current.find(function isTheirs({ person }) {
        return person.id == personId
      })

      if (chat == null) {
        return current
      }

      const otherChats = current.filter(function isOther({ person }) {
        return person.id != personId
      })

      let { firstUnreadId } = chat

      // Whoever writes back has read everything above.
      if (message.mine) {
        firstUnreadId = undefined
      }

      const changedChat = {
        ...chat,
        firstUnreadId,
        time: newTime,
        isArchived: false,
        unreadCount: chat.unreadCount + Number(isUnread),
        messages: [
          ...chat.messages,
          { ...message, id: messageId, day: today, time: newTime },
        ],
      }

      return [changedChat, ...otherChats]
    })

    return messageId
  }

  function changeMessage(
    { personId, messageId }: MessagePlace,
    change: (message: ChatMessage) => ChatMessage,
  ) {
    setChats(function changeOne(current) {
      return current.map(function changeChat(chat) {
        if (chat.person.id != personId) {
          return chat
        }

        const messages = chat.messages.map(function changeIfSame(message) {
          if (message.id == messageId) {
            return change(message)
          }

          return message
        })

        return { ...chat, messages }
      })
    })
  }

  function changeStatus(
    place: MessagePlace,
    status: NonNullable<ConversationMessage['status']>,
  ) {
    changeMessage(place, function setStatus(message) {
      return { ...message, status }
    })
  }

  function isBlockedNow(personId: string) {
    return latest.current.chats.some(function isTheirs({ person, isBlocked }) {
      return person.id == personId && isBlocked
    })
  }

  function answerBack({ person }: Chat, sentKind: SentKind, messageId: string) {
    const place = { personId: person.id, messageId }
    const countName = `${person.id}-${sentKind}`
    const answerNumber = answerCounts.current.get(countName) ?? 0
    let { answers } = person
    let author: string | undefined

    if (sentKind != 'words') {
      answers = answersTo[sentKind]
    }

    const answer = answers[answerNumber % answers.length]

    answerCounts.current.set(countName, answerNumber + 1)

    if (person.isGroup) {
      author = person.line.split(',')[0]
    }

    if (sentKind == 'photo') {
      later(REACTION_MILLISECONDS, function react() {
        if (isBlockedNow(person.id)) {
          return
        }

        changeMessage(place, function addTheirs(message) {
          const reactions = addReactionOfOther(message.reactions ?? [], '❤️')

          return { ...message, reactions }
        })
      })
    }

    later(TYPING_MILLISECONDS, function startTyping() {
      if (isBlockedNow(person.id)) {
        return
      }

      const firstName = author ?? person.name.split(' ')[0] ?? person.name

      change(person.id, { typingNames: [firstName] })
    })

    later(ANSWER_MILLISECONDS, function write() {
      if (isBlockedNow(person.id)) {
        return
      }

      change(person.id, { typingNames: [] })
      addMessage(person.id, { text: answer ?? '', author })

      if (sentKind == 'words') {
        latest.current.onAnswered(person.id, answerNumber)
      }
    })
  }

  return {
    chats,

    find(personId: string) {
      return chats.find(function isTheirs({ person }) {
        return person.id == personId
      })
    },

    // Nobody, unless it is a group.
    listMembers({ person: group }: Chat) {
      return chats
        .filter(function isMember({ person }) {
          return group.memberIds?.includes(person.id) == true
        })
        .map(function readPerson({ person }) {
          return person
        })
    },

    // What was new gets a line above it, and counts as read.
    markOpened(personId: string) {
      const chat = chats.find(function isTheirs({ person }) {
        return person.id == personId
      })

      if (chat == null) {
        return
      }

      let firstUnreadId: string | undefined

      if (chat.unreadCount > 0) {
        firstUnreadId = chat.messages.at(-chat.unreadCount)?.id
      }

      change(personId, { unreadCount: 0, firstUnreadId, typingNames: [] })
    },

    markRead(personId: string, isRead: boolean) {
      change(personId, { unreadCount: Number(isRead == false) })
    },

    pin(personId: string, isPinned: boolean) {
      change(personId, { isPinned })
    },

    mute(personId: string, isMuted: boolean) {
      change(personId, { isMuted })
    },

    block(personId: string, isBlocked: boolean) {
      change(personId, { isBlocked, typingNames: [] })
    },

    report(personId: string) {
      change(personId, { isReported: true })
    },

    archive(personId: string) {
      change(personId, { isArchived: true })
    },

    bringBack(personId: string) {
      change(personId, { isArchived: false })
    },

    saveDraft(personId: string, draft: string) {
      change(personId, { draft })
    },

    send(
      chat: Chat,
      { text, answerTo }: WrittenMessage,
      files: readonly SentFile[] = [],
    ) {
      const personId = chat.person.id
      const messageId = addMessage(personId, {
        text,
        answerTo,
        mine: true,
        status: 'sending',
        ...(files.length > 0 && { files, attachmentLabel: nameFiles(files) }),
      })

      change(personId, { draft: '' })

      const place = { personId, messageId }

      later(SENT_MILLISECONDS, function markSent() {
        changeStatus(place, 'sent')
      })
      later(READ_MILLISECONDS, function markRead() {
        changeStatus(place, 'read')
      })

      answerBack(chat, pickSentKind(files), messageId)
    },

    react(place: MessagePlace, emoji: string) {
      changeMessage(place, function giveOrTakeBack(message) {
        const reactions = giveReaction(message.reactions ?? [], emoji)

        return { ...message, reactions }
      })
    },

    // A call leaves a line in the conversation too.
    noteCall(personId: string, text: string, isMine: boolean) {
      addMessage(personId, { text, mine: isMine })
    },
  }
}
