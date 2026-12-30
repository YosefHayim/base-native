import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  type PromptSuggestion,
  PromptSuggestions,
} from 'touchmade/prompt-suggestions'
import { StreamingText } from 'touchmade/streaming-text'

import copy from '@/copy/prompt-suggestions.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { firstQuestions } from './prompt-suggestions-questions'

const SHEET_EDGE = 24

// Long enough to see which card was pressed.
const PICK_MILLISECONDS = 420

const answers = new Map(Object.entries(copy.answers))

export function PromptSuggestionsShowcase() {
  const [picked, setPicked] = useState<PromptSuggestion | null>(null)
  const [question, setQuestion] = useState<PromptSuggestion | null>(null)
  const [isAnswered, setIsAnswered] = useState(false)

  useEffect(
    function askPickedQuestion() {
      if (picked == null) {
        return
      }

      const asking = setTimeout(function ask() {
        setQuestion(picked)
        setIsAnswered(false)
        setPicked(null)
      }, PICK_MILLISECONDS)

      return function stopAsking() {
        clearTimeout(asking)
      }
    },
    [picked],
  )

  function startOver() {
    setQuestion(null)
    setIsAnswered(false)
  }

  function rememberAnswer() {
    setIsAnswered(true)
  }

  if (question == null) {
    return (
      <ShowcaseSheet>
        <View style={styles.start}>
          <View>
            <Text style={styles.title}>{copy.showcaseTitle}</Text>
            <Text style={styles.line}>{copy.showcaseLine}</Text>
          </View>

          <PromptSuggestions
            inset={SHEET_EDGE}
            onSuggestionPress={setPicked}
            suggestions={firstQuestions}
            variant="card"
          />
        </View>
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={styles.talk}>
        <Bubble align="end" key={question.id} variant="secondary">
          <BubbleContent>{writeQuestion(question)}</BubbleContent>
        </Bubble>

        <Answer
          key={`${question.id} answer`}
          onFinish={rememberAnswer}
          words={answers.get(question.id) ?? ''}
        />

        {isAnswered && (
          <View style={styles.next}>
            <PromptSuggestions
              inset={SHEET_EDGE}
              onSuggestionPress={setPicked}
              suggestions={listOtherQuestions(question)}
              title={copy.showcaseNextTitle}
            />

            <Button
              entrance="none"
              label={copy.showcaseBack}
              onPress={startOver}
              size="sm"
              variant="ghost"
            />
          </View>
        )}
      </View>
    </ShowcaseSheet>
  )
}

interface AnswerProps {
  words: string
  onFinish: () => void
}

function Answer({ words, onFinish }: AnswerProps) {
  const [text, setText] = useState('')

  useEffect(
    function sendWords() {
      const sending = setTimeout(function send() {
        setText(words)
      }, PICK_MILLISECONDS)

      return function stopSending() {
        clearTimeout(sending)
      }
    },
    [words],
  )

  return <StreamingText onFinish={onFinish} size="sm" text={text} />
}

function listOtherQuestions(question: PromptSuggestion) {
  return copy.showcaseNext.filter(function isAnotherOne(suggestion) {
    return suggestion.id != question.id
  })
}

function writeQuestion({ title, description }: PromptSuggestion): string {
  if (description == null) {
    return title
  }

  return `${title} ${description}`
}

const styles = StyleSheet.create({
  start: {
    minHeight: 270,
    justifyContent: 'space-between',
    gap: 24,
  },
  talk: {
    minHeight: 270,
    gap: 18,
  },
  title: {
    color: design.foreground,
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 30,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 30,
  },
  next: {
    marginTop: 'auto',
    gap: 10,
  },
})
