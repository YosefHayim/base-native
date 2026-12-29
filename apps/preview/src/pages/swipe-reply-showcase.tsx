import { useRef, useState } from 'react'
import {
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ChatInput } from 'touchmade/chat-input'
import { design } from 'touchmade/design'
import {
  type QuotedMessage,
  ReplyQuote,
  SwipeReply,
} from 'touchmade/swipe-reply'

import copy from '@/copy/swipe-reply.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface ChatLine extends QuotedMessage {
  id: string
  quoted?: QuotedMessage
}

export function SwipeReplyShowcase() {
  const [lines, setLines] = useState<readonly ChatLine[]>(copy.showcaseLines)
  const [reply, setReply] = useState<QuotedMessage | null>(null)
  const thread = useRef<ScrollViewInstance>(null)

  function forgetReply() {
    setReply(null)
  }

  function sendLine(text: string) {
    const line: ChatLine = { id: `line-${lines.length}`, name: copy.you, text }

    if (reply != null) {
      line.quoted = reply
    }

    setLines([...lines, line])
    setReply(null)
  }

  function scrollToLatest() {
    thread.current?.scrollToEnd({ animated: false })
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.hint}>{copy.showcaseHint}</Text>
      </View>

      <ScrollView
        contentContainerStyle={looks.lines}
        onContentSizeChange={scrollToLatest}
        ref={thread}
        style={looks.thread}
      >
        {lines.map(function showLine(line) {
          return <ChatBubble key={line.id} line={line} onReply={setReply} />
        })}
      </ScrollView>

      <View>
        <ReplyQuote
          words={{ stopReplying: copy.closeQuote }}
          message={reply}
          onRemove={forgetReply}
          style={looks.quote}
        />
        <ChatInput
          entrance="none"
          onSend={sendLine}
          placeholder={copy.fieldPlaceholder}
        />
      </View>
    </ShowcaseSheet>
  )
}

interface ChatBubbleProps {
  line: ChatLine
  onReply: (message: QuotedMessage) => void
}

function ChatBubble({ line, onReply }: ChatBubbleProps) {
  let align: 'start' | 'end' = 'start'
  let variant: 'muted' | 'primary' = 'muted'

  if (line.name == copy.you) {
    align = 'end'
    variant = 'primary'
  }

  function reply() {
    onReply({ name: line.name, text: line.text })
  }

  return (
    <SwipeReply
      align={align}
      label={`${copy.replyTo} ${line.name}: ${line.text}`}
      onReply={reply}
    >
      <Bubble align={align} entrance="fade" variant={variant}>
        {line.quoted == null && <BubbleContent>{line.text}</BubbleContent>}

        {line.quoted != null && (
          <BubbleContent style={looks.answer}>
            <ReplyQuote message={line.quoted} variant="primary" />
            <Text style={looks.answerText}>{line.text}</Text>
          </BubbleContent>
        )}
      </Bubble>
    </SwipeReply>
  )
}

const SHEET_PADDING = 24

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  thread: {
    height: 260,
    flexGrow: 0,
    // Up to the edges of the sheet, so a pulled message leaves by the edge.
    marginHorizontal: -SHEET_PADDING,
  },
  lines: {
    flexGrow: 1,
    paddingHorizontal: SHEET_PADDING,
    justifyContent: 'flex-end',
    gap: 10,
  },
  quote: {
    marginBottom: 8,
  },
  answer: {
    padding: 4,
  },
  answerText: {
    paddingHorizontal: 10,
    paddingBottom: 8,
    color: design.primaryForeground,
    fontSize: design.labelSize,
    lineHeight: 20,
  },
})
