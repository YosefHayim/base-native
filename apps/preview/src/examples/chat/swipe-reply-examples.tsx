import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { design } from 'touchmade/design'
import { ReplyQuote, SwipeReply } from 'touchmade/swipe-reply'

import copy from '@/copy/swipe-reply.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const QUOTED = { name: copy.quotedName, text: copy.quotedText }

export function SwipeReplyExamples() {
  const [quoted, setQuoted] = useState<typeof QUOTED | null>(QUOTED)

  function closeQuote() {
    setQuoted(null)
  }

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sidesNote} title={copy.sidesTitle}>
        <ExampleCase api={copy.startApi} name={copy.startName} span="half">
          <AnsweredMessage align="start" text={copy.startText} />
        </ExampleCase>

        <ExampleCase api={copy.endApi} name={copy.endName} span="half">
          <AnsweredMessage align="end" text={copy.endText} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.quoteNote} title={copy.quoteTitle}>
        <ExampleCase
          api={copy.fieldQuoteApi}
          name={copy.fieldQuoteName}
          span="half"
        >
          <View style={styles.wide}>
            <ReplyQuote
              words={{ stopReplying: copy.closeQuote }}
              message={quoted}
              onRemove={closeQuote}
            />
          </View>
        </ExampleCase>

        <ExampleCase
          api={copy.bubbleQuoteApi}
          name={copy.bubbleQuoteName}
          span="half"
        >
          <Bubble align="end" entrance="none">
            <BubbleContent style={styles.answer}>
              <ReplyQuote message={QUOTED} variant="primary" />
              <Text style={styles.answerText}>{copy.sentText}</Text>
            </BubbleContent>
          </Bubble>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

interface AnsweredMessageProps {
  align: 'start' | 'end'
  text: string
}

function AnsweredMessage({ align, text }: AnsweredMessageProps) {
  const [answerCount, setAnswerCount] = useState(0)
  let status = copy.notAnswered

  if (answerCount > 0) {
    status = `${copy.answered} ${answerCount}×`
  }

  function countAnswer() {
    setAnswerCount(answerCount + 1)
  }

  return (
    <View style={styles.wide}>
      <SwipeReply
        align={align}
        label={`${copy.replyTo} ${text}`}
        onReply={countAnswer}
      >
        <Bubble align={align} entrance="none" variant="secondary">
          <BubbleContent>{text}</BubbleContent>
        </Bubble>
      </SwipeReply>
      <Text style={styles.status}>{status}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wide: {
    width: '100%',
    gap: 12,
  },
  status: {
    color: design.mutedForeground,
    fontSize: 13,
    textAlign: 'center',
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
