import { useEffect, useRef, useState } from 'react'
import type {
  ConversationMessage,
  WrittenMessage,
} from 'touchmade/conversation-screen'

import type { SentFile } from './file-rules'
import {
  type Chat,
  type ChatMessage,
  firstChats,
  newTime,
  today,
} from './messages-data'
import { nameFiles } from './sent-files'

const SENT_MILLISECONDS = 700
const READ_MILLISECONDS = 1500
const TYPING_MILLISECONDS = 2200
const ANSWER_MILLISECONDS = 4800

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

  function changeStatus(
    personId: string,
    messageId: string,
    status: NonNullable<ConversationMessage['status']>,
  ) {
    setChats(function changeOne(current) {
      return current.map(function changeChat(chat) {
        if (chat.person.id != personId) {
          return chat
        }

        const messages = chat.messages.map(function changeMessage(message) {
          if (message.id == messageId) {
            return { ...message, status }
          }

          return message
        })

        return { ...chat, messages }
      })
    })
  }

  function isBlockedNow(personId: string) {
    return latest.current.chats.some(function isTheirs({ person, isBlocked }) {
      return person.id == personId && isBlocked
    })
  }

  function answerBack({ person }: Chat) {
    const answerNumber = answerCounts.current.get(person.id) ?? 0
    const answer = person.answers[answerNumber % person.answers.length]
    let author: string | undefined

    answerCounts.current.set(person.id, answerNumber + 1)

    if (person.isGroup) {
      author = person.line.split(',')[0]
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
      latest.current.onAnswered(person.id, answerNumber)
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

      later(SENT_MILLISECONDS, function markSent() {
        changeStatus(personId, messageId, 'sent')
      })
      later(READ_MILLISECONDS, function markRead() {
        changeStatus(personId, messageId, 'read')
      })

      answerBack(chat)
    },

    // A call leaves a line in the conversation too.
    noteCall(personId: string, text: string, isMine: boolean) {
      addMessage(personId, { text, mine: isMine })
    },
  }
}
