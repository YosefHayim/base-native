import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import type { ScreenAnswer } from '../hooks/use-screen-send'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { QuestionAnswerArea } from './question-answer-area'
import { QuestionPreview } from './question-preview'
import { usePreviewHeight } from './question-preview-parts'
import { QuestionProgress } from './question-progress'
import { useQuestionsFlow } from './questions-screen-parts'
import type { Question, QuestionAnswers } from './questions-screen-rules'
import {
  type QuestionsWords,
  useQuestionsWords,
} from './questions-screen-words'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'

export type {
  Question,
  QuestionAnswer,
  QuestionAnswers,
  QuestionChoice,
} from './questions-screen-rules'

export type { QuestionsWords } from './questions-screen-words'

interface QuestionsScreenProps {
  questions: readonly Question[]
  // The answers of somebody who stopped halfway. They go on where they were.
  defaultAnswers?: QuestionAnswers
  // A small picture of the app that changes with every answer.
  preview?: (answers: QuestionAnswers) => ReactNode
  words?: Partial<QuestionsWords>
  // Opens the keyboard when a question is there to type.
  autoFocus?: boolean
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  // After every answer, so nothing is lost when the app closes.
  onAnswer?: (answers: QuestionAnswers) => void
  onDone: (answers: QuestionAnswers) => ScreenAnswer | Promise<ScreenAnswer>
  // Leaves the first question.
  onBack?: (() => void) | undefined
}

export function QuestionsScreen({
  questions,
  defaultAnswers = {},
  preview,
  words: passedWords,
  autoFocus = true,
  insets = NO_INSETS,
  style,
  onAnswer,
  onDone,
  onBack,
}: QuestionsScreenProps) {
  const words = useQuestionsWords(passedWords)
  const styles = useStyles(createStyles)
  const flow = useQuestionsFlow({
    questions,
    defaultAnswers,
    hasPreview: preview != null,
    words,
    onAnswer,
    onDone,
    onBack,
  })
  const { question, problem, isSending, movement } = flow
  const { previewHeight, rememberScreenHeight } = usePreviewHeight(
    question == null,
  )

  let skipButton: ReactNode = null

  if (flow.skip != null) {
    skipButton = (
      <Pressable
        accessibilityLabel={words.skip}
        accessibilityRole="button"
        style={styles.skip}
        onPress={flow.skip}
      >
        <Text style={styles.skipWords}>{words.skip}</Text>
      </Pressable>
    )
  }

  let mainButton: ReactNode = null

  if (flow.needsMainButton) {
    mainButton = (
      <View>
        <View accessibilityLiveRegion="polite">
          {problem != null && (
            <Text style={styles.problem}>{problem.message}</Text>
          )}
        </View>

        <ScreenButton
          isWaiting={isSending}
          label={flow.mainLabel}
          onPress={flow.pressMainButton}
        />
      </View>
    )
  }

  // Each area below is its own element. To take one out, delete it.
  return (
    <View style={styles.whole} onLayout={rememberScreenHeight}>
      <ScreenFrame
        action={skipButton}
        words={{ back: words.back }}
        footer={mainButton}
        insets={insets}
        pageId={question?.id ?? 'ready'}
        picture={
          <View style={styles.top}>
            <QuestionProgress
              now={flow.placeNumber}
              questions={flow.shownQuestions}
              words={passedWords}
            />

            {preview != null && (
              <QuestionPreview height={previewHeight}>
                {preview(flow.shownAnswers)}
              </QuestionPreview>
            )}
          </View>
        }
        style={style}
        onBack={flow.leaveQuestion}
      >
        <View accessibilityLiveRegion="polite">
          <Entrance
            key={question?.id ?? 'ready'}
            preset={movement}
            style={styles.heading}
          >
            <Text accessibilityRole="header" style={styles.title}>
              {flow.title}
            </Text>
            {question == null && (
              <Text style={styles.line}>{words.readyLine}</Text>
            )}
            {question?.line != null && (
              <Text style={styles.line}>{question.line}</Text>
            )}
          </Entrance>
        </View>

        {question != null && (
          <Entrance key={question.id} preset={movement}>
            <QuestionAnswerArea
              answer={flow.answer}
              autoFocus={autoFocus}
              disabled={isSending}
              wrong={problem != null}
              question={question}
              typedField={flow.typedField}
              words={passedWords}
              onChange={flow.change}
              onChoose={flow.chooseAndGoOn}
              onSend={flow.pressMainButton}
            />
          </Entrance>
        )}
      </ScreenFrame>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      flex: 1,
    },
    top: {
      gap: 20,
    },
    heading: {
      gap: 8,
    },
    title: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    skip: {
      minHeight: TOUCH_SIDE,
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    skipWords: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
    },
    problem: {
      paddingBottom: 12,
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
