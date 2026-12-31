// The workings of the messages: where the list stands, which message is pressed,
// sending again, earlier messages and what a screen reader hears. How they look
// is in message-list.tsx.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { useConversationPlace } from '../../hooks/use-conversation-place'
import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import type { ConversationPerson } from '../conversation-bar/parts'
import {
  type ConversationMessage,
  listConversationLines,
  readMessageWords,
} from '../conversation-lines'
import {
  type MessageActions,
  type MessageTool,
  readAuthorName,
} from '../conversation-screen/message'
import {
  type ConversationWords,
  useConversationWords,
} from '../conversation-screen/words'
import { useConversationNews } from '../use-conversation-news'
import { useConversationResend } from '../use-conversation-resend'

export type ConversationStatus = 'ready' | 'loading' | 'offline' | 'failed'

export interface MessageListProps {
  person: ConversationPerson
  // The oldest first.
  messages: readonly ConversationMessage[]
  status?: ConversationStatus
  // Shows who wrote each message.
  group?: boolean
  // The conversation opens here, under a line that counts what is new.
  firstUnreadId?: string | undefined
  typingNames?: readonly string[]
  onAnswer: (message: ConversationMessage) => void
  onResend?: ((messageId: string) => void) | undefined
  onCopy?: ((message: ConversationMessage) => void) | undefined
  // More to do with a pressed message, such as reading it aloud.
  listMessageTools?:
    | ((message: ConversationMessage) => readonly MessageTool[])
    | undefined
  // Offers six signs over a pressed message. The same one again takes it back.
  onReact?: ((messageId: string, emoji: string) => void) | undefined
  // Shows the button over the oldest message.
  onLoadEarlier?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  // Brings this message into sight and marks it, such as a found one.
  shownMessageId?: string | undefined
  // The pressed message. Pass both to close its tools from outside.
  chosenId?: string | null | undefined
  onChosenChange?: ((chosenId: string | null) => void) | undefined
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  words?: Partial<ConversationWords> | undefined
  style?: StyleProp<ViewStyle>
}

const NO_NAMES: readonly string[] = []
const POINT_MILLISECONDS = 1400
const UNHEARD_SIGN = '\u200b'

export function useMessageList({
  person,
  messages,
  status = 'ready',
  group: isGroup = false,
  firstUnreadId,
  typingNames = NO_NAMES,
  onAnswer,
  onResend,
  onCopy,
  listMessageTools,
  onReact,
  onLoadEarlier,
  shownMessageId,
  chosenId: passedChosenId,
  onChosenChange,
  onRetry,
  words: passedWords,
}: MessageListProps) {
  const words = useConversationWords(passedWords)
  const isReadable = status == 'ready' || status == 'offline'
  const isShown = isReadable && messages.length > 0
  const newsIds = useConversationNews(messages, isReadable)
  const lines = useMemo(
    function listNewestFirst() {
      return listConversationLines(messages, firstUnreadId).reverse()
    },
    [messages, firstUnreadId],
  )
  const place = useConversationPlace({ messages, lines, isShown })
  const resend = useConversationResend(messages, onResend)
  const retrying = useScreenSend(words.stillFailed)
  const earlierLoad = useScreenSend(words.earlierFailed)

  const [ownChosenId, setOwnChosenId] = useState<string | null>(null)
  const [pointedId, setPointedId] = useState<string | null>(null)
  let chosenId = ownChosenId

  if (passedChosenId !== undefined) {
    // Null means that nothing is pressed, so only a missing setting is skipped.
    chosenId = passedChosenId
  }

  function choose(nextChosenId: string | null) {
    setOwnChosenId(nextChosenId)
    onChosenChange?.(nextChosenId)
  }

  // The rows keep the same actions, so they are only drawn again when their own
  // message changes. What the actions need is read when somebody presses.
  const latest = useRef({
    goToMessage: place.goToMessage,
    chosenId,
    choose,
    onAnswer,
    onCopy,
    onReact,
    resend,
  })

  useLayoutEffect(function rememberLatest() {
    latest.current = {
      goToMessage: place.goToMessage,
      chosenId,
      choose,
      onAnswer,
      onCopy,
      onReact,
      resend,
    }
  })

  useEffect(
    function stopPointing() {
      if (pointedId == null) {
        return
      }

      const stopping = setTimeout(function forgetPointed() {
        setPointedId(null)
      }, POINT_MILLISECONDS)

      return function keepPointing() {
        clearTimeout(stopping)
      }
    },
    [pointedId],
  )

  useEffect(
    function goToShown() {
      if (shownMessageId != null) {
        latest.current.goToMessage(shownMessageId)
      }
    },
    [shownMessageId],
  )

  const canCopy = onCopy != null
  const canReact = onReact != null
  const canResend = onResend != null

  const actions = useMemo(
    function prepareActions(): MessageActions {
      return {
        canCopy,
        canReact,
        canResend,
        onChoose: function toggleChosen(messageId) {
          if (messageId == latest.current.chosenId) {
            latest.current.choose(null)
            return
          }

          latest.current.choose(messageId)
        },
        onAnswer: function startAnswer(message) {
          latest.current.choose(null)
          latest.current.onAnswer(message)
        },
        onGoTo: function goToAnswered(messageId) {
          latest.current.goToMessage(messageId)
          setPointedId(messageId)
        },
        onCopy: function copyMessage(message) {
          latest.current.onCopy?.(message)
          latest.current.choose(null)
        },
        onReact: function react(messageId, emoji) {
          latest.current.onReact?.(messageId, emoji)
          latest.current.choose(null)
        },
        onResend: function resendMessage(messageId) {
          latest.current.resend?.(messageId)
        },
      }
    },
    [canCopy, canReact, canResend],
  )

  const newestMessage = messages.at(-1)
  let newestWords = ''
  let spokenTyping = ''
  let spokenNews = ''

  if (newestMessage != null) {
    const authorName = readAuthorName(newestMessage, person.name, words)
    const messageWords = readMessageWords(newestMessage)

    newestWords = words.newestSays(authorName, messageWords)
  }

  if (typingNames.length > 0) {
    spokenTyping = words.typing(typingNames)
  }

  if (newestMessage != null && newsIds.has(newestMessage.id)) {
    spokenNews = newestWords
  }

  // A screen reader only says what changed, also when somebody writes the same
  // word twice.
  if (newsIds.size % 2 == 1) {
    spokenNews += UNHEARD_SIGN
  }

  function readRow(message: ConversationMessage) {
    const answeredMessage = messages.find(function isAnswered({ id }) {
      return id == message.answerTo
    })
    const isChosen = chosenId == message.id
    let moreTools: readonly MessageTool[] | undefined
    let rowEntrance: EntrancePreset = 'none'

    if (isChosen) {
      moreTools = listMessageTools?.(message)
    }

    if (newsIds.has(message.id)) {
      rowEntrance = 'rise'
    }

    return {
      actions,
      answered: answeredMessage,
      entrance: rowEntrance,
      isChosen,
      moreTools,
      isGroup,
      isPointedAt: message.id == pointedId || message.id == shownMessageId,
      personName: person.name,
      words,
    }
  }

  let earlierLabel = words.earlier

  if (earlierLoad.problem != null) {
    earlierLabel = words.tryAgain
  }

  let earlierButton = null

  if (onLoadEarlier != null) {
    earlierButton = {
      label: earlierLabel,
      isWaiting: earlierLoad.isSending,
      onPress() {
        earlierLoad.send(onLoadEarlier)
      },
    }
  }

  let retryButton = null

  if (onRetry != null) {
    retryButton = {
      label: words.tryAgain,
      isWaiting: retrying.isSending,
      onPress() {
        retrying.send(onRetry)
      },
    }
  }

  return {
    words,
    status,
    isReadable,
    isShown,
    isTyping: typingNames.length > 0,
    lines,
    place,
    readRow,
    newestMessage,
    newestWords,
    spokenTyping,
    spokenNews,
    earlierButton,
    earlierProblem: earlierLoad.problem,
    retryButton,
    retryProblem: retrying.problem,
  }
}
