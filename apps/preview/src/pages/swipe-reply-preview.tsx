import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { design } from 'touchmade/design'
import { ReplyQuote, SwipeReply } from 'touchmade/swipe-reply'

import copy from '@/copy/swipe-reply.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const QUOTED = { name: copy.quotedName, text: copy.quotedText }

export function SwipeReplyPreview() {
  const [quoted, setQuoted] = useState<typeof QUOTED | null>(QUOTED)

  function closeQuote() {
    setQuoted(null)
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.sidesNote} title={copy.sidesTitle}>
        <SampleCase api={copy.startApi} name={copy.startName} span="half">
          <AnsweredMessage align="start" text={copy.startText} />
        </SampleCase>

        <SampleCase api={copy.endApi} name={copy.endName} span="half">
          <AnsweredMessage align="end" text={copy.endText} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.quoteNote} title={copy.quoteTitle}>
        <SampleCase
          api={copy.fieldQuoteApi}
          name={copy.fieldQuoteName}
          span="half"
        >
          <View style={looks.wide}>
            <ReplyQuote
              words={{ stopReplying: copy.closeQuote }}
              message={quoted}
              onRemove={closeQuote}
            />
          </View>
        </SampleCase>

        <SampleCase
          api={copy.bubbleQuoteApi}
          name={copy.bubbleQuoteName}
          span="half"
        >
          <Bubble align="end" entrance="none">
            <BubbleContent style={looks.answer}>
              <ReplyQuote message={QUOTED} variant="primary" />
              <Text style={looks.answerText}>{copy.sentText}</Text>
            </BubbleContent>
          </Bubble>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
    <View style={looks.wide}>
      <SwipeReply
        align={align}
        label={`${copy.replyTo} ${text}`}
        onReply={countAnswer}
      >
        <Bubble align={align} entrance="none" variant="secondary">
          <BubbleContent>{text}</BubbleContent>
        </Bubble>
      </SwipeReply>
      <Text style={looks.status}>{status}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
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
