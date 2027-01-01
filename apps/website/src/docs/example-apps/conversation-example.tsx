import { useEffect, useRef, useState } from 'react'
import {
  type ConversationMessage,
  ConversationScreen,
  type ConversationStatus,
  type WrittenMessage,
} from 'touchmade/conversation-screen'
import { copyText } from 'touchmade/parts/copy-text'

import copy from '@/components/screens/conversation-screen/words.json'

import { exampleApp } from './example-app'
import { facesByName } from './example-people'

interface ConversationExampleProps {
  status?: ConversationStatus
  firstUnreadId?: string
  defaultDraft?: string
  // The last message of your own never went out.
  hasFailed?: boolean
}

const SENT_MILLISECONDS = 700
const READ_MILLISECONDS = 1500
const TYPING_MILLISECONDS = 2200
const ANSWER_MILLISECONDS = 4800

export const noa = {
  name: copy.person,
  line: copy.online,
  person: facesByName[copy.person],
  presence: 'online',
} as const

export const exampleMessages = copy.messages.map(readMessage)
export const exampleGroupMessages = copy.groupMessages.map(readMessage)

interface MessageCopy extends Omit<ConversationMessage, 'status'> {
  status?: string | undefined
}

// The copy file only knows text, so what is already read gets its status here.
function readMessage(message: MessageCopy): ConversationMessage {
  if (message.mine) {
    return { ...message, status: 'read' }
  }

  const { author = '' } = message

  return { ...message, person: facesByName[author], status: undefined }
}

const failedMessages = exampleMessages.map(function failLast(message) {
  if (message.id == 'nine') {
    return { ...message, status: 'failed' } as const
  }

  return message
})

// A conversation in which Noa really answers.
export function ConversationExample({
  status = 'ready',
  firstUnreadId,
  defaultDraft = '',
  hasFailed = false,
}: ConversationExampleProps) {
  const [messages, setMessages] = useState(function pickMessages() {
    if (hasFailed) {
      return failedMessages
    }

    return exampleMessages
  })
  const [typingNames, setTypingNames] = useState<readonly string[]>([])
  const sentCount = useRef(0)
  const waits = useRef<ReturnType<typeof setTimeout>[]>([])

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

  function addMessage(message: ConversationMessage) {
    setMessages(function addLast(current) {
      return [...current, message]
    })
  }

  function changeStatus(
    messageId: string,
    nextStatus: ConversationMessage['status'],
  ) {
    setMessages(function changeOne(current) {
      return current.map(function change(message) {
        if (message.id == messageId) {
          return { ...message, status: nextStatus }
        }

        return message
      })
    })
  }

  function deliver(messageId: string) {
    const answerNumber = sentCount.current % copy.answers.length
    const answer = copy.answers[answerNumber] ?? copy.answers[0]

    sentCount.current += 1
    changeStatus(messageId, 'sending')

    later(SENT_MILLISECONDS, function markSent() {
      changeStatus(messageId, 'sent')
    })
    later(READ_MILLISECONDS, function markRead() {
      changeStatus(messageId, 'read')
    })
    later(TYPING_MILLISECONDS, function startTyping() {
      setTypingNames([copy.firstName])
    })
    later(ANSWER_MILLISECONDS, function answerBack() {
      setTypingNames([])
      addMessage({
        id: `${messageId}-answer`,
        text: answer ?? '',
        day: copy.today,
        time: copy.newTime,
      })
    })
  }

  function send({ text, answerTo }: WrittenMessage) {
    const messageId = `sent-${sentCount.current}`

    addMessage({
      id: messageId,
      text,
      answerTo,
      day: copy.today,
      time: copy.newTime,
      mine: true,
      status: 'sending',
    })

    if (status != 'offline') {
      deliver(messageId)
    }
  }

  return (
    <ConversationScreen
      conversationId="noa"
      defaultDraft={defaultDraft}
      firstUnreadId={firstUnreadId}
      messages={messages}
      person={noa}
      status={status}
      typingNames={typingNames}
      onAttach={exampleApp.opensAnotherScreen}
      onBack={exampleApp.opensAnotherScreen}
      onCall={exampleApp.opensAnotherScreen}
      onCopy={function copyMessage({ text }) {
        copyText(text)
      }}
      onResend={deliver}
      onRetry={exampleApp.losesConnection}
      onSend={send}
      onVideoCall={exampleApp.opensAnotherScreen}
    />
  )
}
