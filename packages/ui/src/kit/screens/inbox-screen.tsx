import { InboxScreen } from 'touchmade/inbox-screen'

import { loadConversations, saveConversationRead } from '../data/inbox-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function InboxPage({ insets, openScreen, goBack }: KitScreenProps) {
  const {
    loaded: conversations,
    setLoaded,
    hasFailed,
    tryAgain,
  } = useLoaded(loadConversations)

  function handleOpen(conversationId: string) {
    openScreen('conversation-screen', conversationId)
  }

  function handleReadChange(conversationId: string, isRead: boolean) {
    let unreadCount = 1

    if (isRead) {
      unreadCount = 0
    }

    const changed = conversations?.map(function changeRead(conversation) {
      if (conversation.id == conversationId) {
        return { ...conversation, unreadCount }
      }

      return conversation
    })

    setLoaded(changed ?? null)
    saveConversationRead(conversationId, isRead)
  }

  if (conversations == null) {
    return (
      <WaitingScreen
        hasFailed={hasFailed}
        insets={insets}
        onBack={goBack}
        onRetry={tryAgain}
      />
    )
  }

  return (
    <InboxScreen
      conversations={conversations}
      insets={insets}
      onBack={goBack}
      onOpen={handleOpen}
      onReadChange={handleReadChange}
    />
  )
}
