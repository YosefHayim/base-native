import { useState } from 'react'
import { Share, StyleSheet, View } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Markdown } from 'touchmade/markdown'
import { ReplyActions, type ReplyVote } from 'touchmade/reply-actions'
import { StreamingText } from 'touchmade/streaming-text'

import copy from '@/copy/reply-actions.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { useUnevenAnswer } from './streaming-text-feed'

export function ReplyActionsShowcase() {
  const [answerNumber, setAnswerNumber] = useState(0)
  const answers = copy.showcaseAnswers
  const answerText = answers[answerNumber % answers.length] ?? ''

  function askAgain() {
    setAnswerNumber(answerNumber + 1)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.talk}>
        <Question words={copy.olderQuestion} />

        <ReplyActions entrance="none" quiet text={copy.olderAnswer}>
          <Markdown size="sm" style={styles.words} text={copy.olderAnswer} />
        </ReplyActions>

        <Question words={copy.showcaseQuestion} />

        <NewestAnswer
          isFirst={answerNumber == 0}
          key={answerNumber}
          onRetry={askAgain}
          text={answerText}
        />
      </View>
    </ShowcaseSheet>
  )
}

interface QuestionProps {
  words: string
}

function Question({ words }: QuestionProps) {
  return (
    <Bubble align="end" entrance="none" variant="secondary">
      <BubbleContent>{words}</BubbleContent>
    </Bubble>
  )
}

interface NewestAnswerProps {
  text: string
  isFirst: boolean
  onRetry: () => void
}

function NewestAnswer({ text, isFirst, onRetry }: NewestAnswerProps) {
  const answer = useUnevenAnswer(text, pickFirstStatus(isFirst))
  const [isComplete, setIsComplete] = useState(isFirst)
  const [vote, setVote] = useState<ReplyVote | null>(null)

  function rememberEnd() {
    setIsComplete(true)
  }

  return (
    <View style={styles.newest}>
      <StreamingText
        onFinish={rememberEnd}
        renderText={showMarkdown}
        status={answer.status}
        style={styles.words}
        text={answer.text}
      />

      {isComplete && (
        <ReplyActions
          onRetry={onRetry}
          onShare={shareAnswer}
          onVoteChange={setVote}
          text={text}
          vote={vote}
        />
      )}
    </View>
  )

  async function shareAnswer() {
    try {
      await Share.share({ message: text })
    } catch (error) {
      // Not every browser can share, and closing the sheet counts as a no.
      console.info({ error })
    }
  }
}

function showMarkdown(shownText: string, isArriving: boolean) {
  return <Markdown size="sm" streaming={isArriving} text={shownText} />
}

function pickFirstStatus(isFirst: boolean): 'done' | 'streaming' {
  if (isFirst) {
    return 'done'
  }

  return 'streaming'
}

const styles = StyleSheet.create({
  talk: {
    gap: 16,
  },
  words: {
    marginBottom: 6,
  },
  // The page keeps its place while another answer is written.
  newest: {
    minHeight: 104,
  },
})
