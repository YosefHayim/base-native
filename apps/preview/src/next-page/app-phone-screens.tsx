import { useState } from 'react'
import { CartScreen } from 'touchmade/cart-screen'
import {
  type ConversationMessage,
  ConversationScreen,
} from 'touchmade/conversation-screen'
import { InboxScreen, type InboxStatus } from 'touchmade/inbox-screen'
import { ProblemScreen } from 'touchmade/problem-screen'
import { ScreenFrame } from 'touchmade/screen-frame'
import { SearchScreen } from 'touchmade/search-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { SuccessScreen } from 'touchmade/success-screen'

import searchCopy from '@/copy/search-screen.json'
import { exampleApp, waitLikeANetwork } from '@/docs/example-apps/example-app'
import { exampleConversations } from '@/docs/example-apps/inbox-example'
import {
  findTitle,
  searchStudio,
} from '@/examples/screens/search-screen-studio'

import words from './words.json'

const { apps } = words

const REPLY_AFTER_MILLISECONDS = 1400

interface MessagesProps {
  status: InboxStatus
  onRetried: () => void
}

export function MessagesApp({ status, onRetried }: MessagesProps) {
  const [openId, setOpenId] = useState<string | null>(null)
  const [threads, setThreads] = useState<Record<string, ConversationMessage[]>>(
    {},
  )
  const [typingName, setTypingName] = useState<string | null>(null)

  const conversation = exampleConversations.find(function isOpen({ id }) {
    return id == openId
  })

  async function retry() {
    await waitLikeANetwork()
    onRetried()
  }

  function answerLater(conversationId: string, name: string) {
    setTypingName(name)

    setTimeout(function answer() {
      setTypingName(null)
      setThreads(function addAnswer(known) {
        const thread = known[conversationId] ?? []
        const reply: ConversationMessage = {
          id: `reply-${thread.length}`,
          text: apps.reply,
          day: apps.today,
          time: apps.time,
        }

        return { ...known, [conversationId]: [...thread, reply] }
      })
    }, REPLY_AFTER_MILLISECONDS)
  }

  if (conversation == null) {
    return (
      <InboxScreen
        conversations={exampleConversations}
        onCompose={exampleApp.opensAnotherScreen}
        onOpen={setOpenId}
        onRetry={retry}
        status={status}
      />
    )
  }

  const firstMessage: ConversationMessage = {
    id: 'first',
    text: conversation.lastMessage,
    day: apps.today,
    time: conversation.time,
    mine: conversation.mine,
  }
  const sentMessages = threads[conversation.id] ?? []
  const typingNames: string[] = []

  if (typingName != null) {
    typingNames.push(typingName)
  }

  return (
    <ConversationScreen
      conversationId={conversation.id}
      messages={[firstMessage, ...sentMessages]}
      onBack={function goBack() {
        setOpenId(null)
      }}
      onResend={function sendAgain(messageId) {
        if (status == 'offline') {
          return
        }

        setThreads(function markSent(known) {
          const thread = known[conversation.id] ?? []
          const nextThread = thread.map(function markOne(message) {
            if (message.id != messageId) {
              return message
            }

            return { ...message, status: 'sent' as const }
          })

          return { ...known, [conversation.id]: nextThread }
        })
        answerLater(conversation.id, conversation.name)
      }}
      onRetry={retry}
      onSend={function send({ text }) {
        const isOffline = status == 'offline'
        const message: ConversationMessage = {
          id: `mine-${sentMessages.length}`,
          text,
          day: apps.today,
          time: apps.time,
          mine: true,
          status: 'sent',
        }

        if (isOffline) {
          message.status = 'failed'
        }

        setThreads(function addMine(known) {
          const thread = known[conversation.id] ?? []

          return { ...known, [conversation.id]: [...thread, message] }
        })

        if (isOffline == false) {
          answerLater(conversation.id, conversation.name)
        }
      }}
      person={{ name: conversation.name, person: conversation.person }}
      status={status}
      typingNames={typingNames}
    />
  )
}

export function SearchApp() {
  const [recent, setRecent] = useState(searchCopy.recent)
  const [openedId, setOpenedId] = useState<string | null>(null)

  if (openedId != null) {
    return (
      <ScreenFrame
        line={searchCopy.openedLine}
        onBack={function goBack() {
          setOpenedId(null)
        }}
        title={findTitle(openedId)}
      />
    )
  }

  return (
    <SearchScreen
      filters={searchCopy.filters}
      ideas={searchCopy.ideas}
      onOpen={setOpenedId}
      onRecentChange={setRecent}
      onSearch={searchStudio}
      recent={recent}
    />
  )
}

export function CartApp() {
  const [isPaid, setIsPaid] = useState(false)

  if (isPaid) {
    return (
      <SuccessScreen
        line={apps.paidLine}
        onDone={function shopAgain() {
          setIsPaid(false)
        }}
        title={apps.paidTitle}
      />
    )
  }

  return (
    <CartScreen
      currency="EUR"
      defaultItems={apps.cart}
      onCheckout={async function pay() {
        await waitLikeANetwork()
        setIsPaid(true)
      }}
    />
  )
}

export function ConnectionApp() {
  const [visit, setVisit] = useState(1)

  return (
    <ProblemScreen
      key={visit}
      kind="offline"
      onDone={function loseAgain() {
        setVisit(visit + 1)
      }}
      onRetry={waitLikeANetwork}
    />
  )
}

export function SignInApp() {
  const [isSignedIn, setIsSignedIn] = useState(false)

  if (isSignedIn) {
    return (
      <SuccessScreen
        onDone={function signOut() {
          setIsSignedIn(false)
        }}
        title={apps.signedIn}
      />
    )
  }

  return (
    <SignInScreen
      onForgotPassword={exampleApp.opensAnotherScreen}
      onSignIn={async function signIn() {
        await waitLikeANetwork()
        setIsSignedIn(true)
      }}
      onSignUp={exampleApp.opensAnotherScreen}
    />
  )
}
