import { Link } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { CodeBox } from '@/docs/component-page/code-box'
import { docsColors, pickCodeFont } from '@/docs/theme/docs-colors'
import en from '../../en.json'
import {
  type AnswerLinks,
  type AnswerPiece,
  readAnswerPieces,
} from './answer-pieces'

// Written by hand for one component. Names stand between two `, see
// readAnswerPieces.
export interface Answers {
  goodFor: string
  betterElsewhere: string
  realData: string
  realDataCode?: string
  links: AnswerLinks
}

interface ComponentAnswersProps {
  answers: Answers
}

export function ComponentAnswers({ answers }: ComponentAnswersProps) {
  const { goodFor, betterElsewhere, realData, realDataCode, links } = answers

  return (
    <View>
      <Answer links={links} title={en.answerGoodFor} words={goodFor} />
      <Answer
        links={links}
        title={en.answerBetterElsewhere}
        words={betterElsewhere}
      />
      <Answer
        code={realDataCode}
        links={links}
        title={en.answerRealData}
        words={realData}
      />
    </View>
  )
}

// A question that people really ask about one component. Names stand between
// two ` in the answer here too.
export interface Question {
  question: string
  answer: string
  code?: string
  links?: AnswerLinks
  // Where somebody asked it. The page doesn't show it.
  source: string
}

interface ComponentQuestionsProps {
  questions: readonly Question[]
}

export function ComponentQuestions({ questions }: ComponentQuestionsProps) {
  return (
    <View>
      {questions.map(function showQuestion({ question, answer, code, links }) {
        return (
          <Answer
            key={question}
            code={code}
            links={links ?? {}}
            title={question}
            words={answer}
          />
        )
      })}
    </View>
  )
}

interface AnswerProps {
  title: string
  words: string
  links: AnswerLinks
  code?: string | undefined
}

function Answer({ title, words, links, code }: AnswerProps) {
  return (
    <View style={styles.answer} testID="answer">
      <Text
        aria-level={3}
        role="heading"
        style={styles.title}
        testID="answer-title"
      >
        {title}
      </Text>

      <View style={styles.said}>
        <Text style={styles.words} testID="answer-words">
          {readAnswerPieces(words, links).map(showPiece)}
        </Text>

        {code != null && <CodeBox sample={code} />}
      </View>
    </View>
  )
}

function showPiece({ start, words, kind, address }: AnswerPiece) {
  switch (kind) {
    case 'plain':
      return <Text key={start}>{words}</Text>

    case 'code':
      return (
        <Text key={start} style={styles.code}>
          {words}
        </Text>
      )

    case 'link':
      return (
        <Link key={start} href={{ pathname: address }} style={styles.link}>
          {words}
        </Link>
      )
  }
}

const styles = StyleSheet.create({
  answer: {
    gap: 10,
    paddingVertical: 24,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  title: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 26,
  },
  said: {
    maxWidth: 680,
    minWidth: 0,
    gap: 18,
  },
  words: {
    color: design.foreground,
    fontSize: 16,
    lineHeight: 26,
  },
  code: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: docsColors.fill,
    fontFamily: pickCodeFont(),
    fontSize: 14,
  },
  link: {
    color: docsColors.accent,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
})
