import { useState } from 'react'
import {
  type InboxConversation,
  InboxScreen,
  type InboxWords,
} from 'touchmade/inbox-screen'
import type { ScreenInsets } from 'touchmade/screen-frame'

import copy from '@/copy/inbox-screen.json'

import { exampleApp } from './example-app'
import { noa } from './example-people'

interface InboxExampleProps {
  defaultSearch?: string
  status?: 'ready' | 'offline'
  words?: Partial<InboxWords>
  insets?: ScreenInsets
  onOpen?: (conversationId: string) => void
}

const onlineIds = ['maya']

export const exampleConversations = copy.conversations.map(
  function addPresence(conversation): InboxConversation {
    if (conversation.id == 'noa') {
      return { ...conversation, presence: 'online', person: noa }
    }

    if (onlineIds.includes(conversation.id)) {
      return { ...conversation, presence: 'online' }
    }

    return conversation
  },
)

// An inbox that keeps what people do with it.
export function InboxExample({
  defaultSearch = '',
  status = 'ready',
  words,
  insets,
  onOpen = exampleApp.opensAnotherScreen,
}: InboxExampleProps) {
  const [conversations, setConversations] = useState(exampleConversations)
  const [archivedIds, setArchivedIds] = useState<readonly string[]>([])

  const shownConversations = conversations.filter(function isInInbox({ id }) {
    return archivedIds.includes(id) == false
  })

  function change(conversationId: string, changes: Partial<InboxConversation>) {
    setConversations(
      conversations.map(function changeOne(conversation) {
        if (conversation.id == conversationId) {
          return { ...conversation, ...changes }
        }

        return conversation
      }),
    )
  }

  function changeRead(conversationId: string, read: boolean) {
    change(conversationId, { unreadCount: Number(read == false) })
  }

  function changePinned(conversationId: string, pinned: boolean) {
    change(conversationId, { pinned })
  }

  function archive(conversationId: string) {
    setArchivedIds([...archivedIds, conversationId])
  }

  function bringBack(conversationId: string) {
    setArchivedIds(
      archivedIds.filter(function isOther(archivedId) {
        return archivedId != conversationId
      }),
    )
  }

  function open(conversationId: string) {
    changeRead(conversationId, true)
    onOpen(conversationId)
  }

  return (
    <InboxScreen
      conversations={shownConversations}
      defaultSearch={defaultSearch}
      insets={insets}
      status={status}
      words={words}
      onArchive={archive}
      onCompose={exampleApp.opensAnotherScreen}
      onOpen={open}
      onPinnedChange={changePinned}
      onReadChange={changeRead}
      onUndoArchive={bringBack}
    />
  )
}
