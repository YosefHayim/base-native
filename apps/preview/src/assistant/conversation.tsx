import { Link } from 'expo-router'
import { type RefObject, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Announcement } from 'touchmade/announcement'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ChatInput, type ChatInputInstance } from 'touchmade/chat-input'
import { design } from 'touchmade/design'
import {
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from 'touchmade/message-scroller'
import {
  type PromptSuggestion,
  PromptSuggestions,
} from 'touchmade/prompt-suggestions'
import { TypingDots } from 'touchmade/typing-dots'

import type { Exchange } from './chat-memory'
import { ShownReply } from './shown-reply'
import { writeSpokenReply } from './spoken-reply'
import type { Chat } from './use-chat'
import { firstQuestions, words } from './words'

interface ConversationProps {
  chat: Chat
  fieldRef: RefObject<ChatInputInstance | null>
  onSearch: () => void
}

// Our server takes no more.
const LONGEST_QUESTION = 500
const assistantWriting = [{ name: words.title }]

export function Conversation({ chat, fieldRef, onSearch }: ConversationProps) {
  const { exchanges, isWaiting } = chat
  const [typedQuestion, setTypedQuestion] = useState('')
  const isTooLong = typedQuestion.trim().length > LONGEST_QUESTION

  function handleSend(question: string) {
    // The field empties itself, so a question that is too long goes back in.
    if (question.length > LONGEST_QUESTION) {
      setTypedQuestion(question)
      return
    }

    void chat.ask(question)
  }

  function handleSuggestion(suggestion: PromptSuggestion) {
    void chat.ask(suggestion.title)
  }

  function describeWriting() {
    return words.isWriting
  }

  // With its answer it is a new row, so the question is scrolled to the top once
  // more, now that there is enough below it.
  function showExchange({ id, question, reply }: Exchange) {
    const isAnswered = reply != null

    return (
      <MessageScrollerItem
        key={`${id} ${isAnswered}`}
        scrollAnchor
        style={looks.exchange}
      >
        <Bubble align="end" entrance="none">
          <BubbleContent>{question}</BubbleContent>
        </Bubble>

        {isAnswered && <ShownReply reply={reply} onSearch={onSearch} />}

        {isAnswered == false && (
          <TypingDots
            avatars={false}
            words={{ oneIsWriting: describeWriting }}
            people={assistantWriting}
          />
        )}
      </MessageScrollerItem>
    )
  }

  return (
    <>
      <Announcement words={writeSpokenReply(exchanges.at(-1)?.reply)} />

      <MessageScrollerProvider>
        {/* MessageScroller needs a height in numbers. This one fills the window. */}
        <View style={looks.scroller}>
          <MessageScrollerViewport>
            <MessageScrollerContent style={looks.messages}>
              <Bubble variant="secondary">
                <BubbleContent>{words.greeting}</BubbleContent>
              </Bubble>

              {exchanges.length == 0 && (
                <PromptSuggestions
                  label={words.suggestions}
                  layout="wrap"
                  suggestions={firstQuestions}
                  onSuggestionPress={handleSuggestion}
                />
              )}

              {exchanges.map(showExchange)}
            </MessageScrollerContent>
          </MessageScrollerViewport>
        </View>
      </MessageScrollerProvider>

      <View style={looks.foot}>
        {isTooLong && (
          <Text role="alert" style={looks.tooLong}>
            {words.tooLong}
          </Text>
        )}

        <ChatInput
          busy={isWaiting}
          entrance="none"
          label={words.field}
          maxLines={4}
          placeholder={words.placeholder}
          ref={fieldRef}
          words={{ send: words.send, stop: words.stop }}
          value={typedQuestion}
          onChangeText={setTypedQuestion}
          onSend={handleSend}
          onStop={chat.stop}
        />

        <Text style={looks.note}>
          {words.noteBefore}{' '}
          <Link href="/privacy" style={looks.privacy}>
            {words.privacy}
          </Link>
        </Text>
      </View>
    </>
  )
}

const looks = StyleSheet.create({
  scroller: {
    flex: 1,
  },
  messages: {
    gap: 12,
    padding: 16,
  },
  // The space at its top stays when the question is scrolled up to the edge.
  exchange: {
    gap: 12,
    paddingTop: 12,
  },
  foot: {
    gap: 8,
    paddingTop: 8,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  tooLong: {
    paddingHorizontal: 8,
    color: design.destructive,
    fontSize: 13,
  },
  note: {
    paddingHorizontal: 8,
    color: design.mutedForeground,
    fontSize: 12,
    lineHeight: 18,
  },
  privacy: {
    color: design.foreground,
    textDecorationLine: 'underline',
  },
})
