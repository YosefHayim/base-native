import { useEffect, useRef, useState } from 'react'
import {
  type ConversationMessage,
  ConversationScreen,
} from 'touchmade/conversation-screen'
import { copyText } from 'touchmade/parts/copy-text'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'

import { courierTalk, shopWords } from './shop-data'

const TYPING_MILLISECONDS = 1100
const ANSWER_MILLISECONDS = 3200

const firstMessages: readonly ConversationMessage[] = [
  {
    id: 'first',
    text: courierTalk.first,
    day: shopWords.todayInChat,
    time: courierTalk.firstTime,
  },
]

interface CourierChatProps {
  courier: { name: string; line: string }
  insets: ScreenInsets
  onBack: () => void
}

// A few words with the person who brings the parcel.
export function CourierChat({ courier, insets, onBack }: CourierChatProps) {
  const [messages, setMessages] = useState(firstMessages)
  const [isTyping, setIsTyping] = useState(false)
  const answerCount = useRef(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(function stayQuietAfterwards() {
    const waitingTimers = timers.current

    return function stopAnswering() {
      for (const timer of waitingTimers) {
        clearTimeout(timer)
      }
    }
  }, [])

  function answer(text: string) {
    timers.current.push(
      setTimeout(function startTyping() {
        setIsTyping(true)
      }, TYPING_MILLISECONDS),
      setTimeout(function sendAnswer() {
        setIsTyping(false)
        setMessages(function addAnswer(messagesBefore) {
          return [
            ...messagesBefore,
            {
              id: `message-${messagesBefore.length}`,
              text,
              day: shopWords.todayInChat,
              time: courierTalk.newTime,
            },
          ]
        })
      }, ANSWER_MILLISECONDS),
    )
  }

  let typingNames: string[] = []

  if (isTyping) {
    typingNames = [courier.name]
  }

  return (
    <ConversationScreen
      conversationId="courier"
      insets={insets}
      messages={messages}
      person={{ name: courier.name, line: courier.line }}
      typingNames={typingNames}
      onBack={onBack}
      onCopy={function copyMessage({ text }) {
        copyText(text)
      }}
      onSend={function send({ text, answerTo }) {
        const nextAnswer = courierTalk.answers[answerCount.current]

        setMessages([
          ...messages,
          {
            id: `message-${messages.length}`,
            text,
            answerTo,
            day: shopWords.todayInChat,
            time: courierTalk.newTime,
            mine: true,
            status: 'read',
          },
        ])

        if (nextAnswer != null) {
          answerCount.current += 1
          answer(nextAnswer)
        }
      }}
    />
  )
}
