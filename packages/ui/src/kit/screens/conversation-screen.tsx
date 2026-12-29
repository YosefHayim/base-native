import { useState } from 'react'
import {
  type ConversationMessage,
  ConversationScreen,
  type WrittenMessage,
} from 'touchmade/conversation-screen'

import { loadConversation, sendMessage } from '../data/conversation-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function ConversationPage({ id, insets, goBack }: KitScreenProps) {
  const [ownMessages, setOwnMessages] = useState<ConversationMessage[]>([])
  const {
    loaded: conversation,
    hasFailed,
    tryAgain,
  } = useLoaded(loadConversation, id)

  async function sendToServer(message: ConversationMessage) {
    let status: 'sent' | 'failed' = 'sent'

    try {
      await sendMessage(message.text)
    } catch (error) {
      console.error({ error })
      status = 'failed'
    }

    setOwnMessages(function markMessage(messages) {
      return messages.map(function changeStatus(ownMessage) {
        if (ownMessage.id == message.id) {
          return { ...ownMessage, status }
        }

        return ownMessage
      })
    })
  }

  function handleSend({ text, answerTo }: WrittenMessage) {
    const message: ConversationMessage = {
      id: `own-${ownMessages.length + 1}`,
      text,
      answerTo,
      day: 'Today',
      time: writeTimeNow(),
      mine: true,
      status: 'sending',
    }

    setOwnMessages([...ownMessages, message])
    sendToServer(message)
  }

  if (conversation == null) {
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
    <ConversationScreen
      conversationId={id ?? conversation.personName}
      insets={insets}
      messages={[...conversation.messages, ...ownMessages]}
      person={{ name: conversation.personName }}
      onBack={goBack}
      onSend={handleSend}
    />
  )
}

function writeTimeNow() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}
