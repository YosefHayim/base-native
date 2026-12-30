import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { Question } from './help-question'
import {
  type HelpQuestionsTried,
  useHelpQuestions,
} from './help-questions-parts'
import { type HelpWords, useHelpWords } from './help-screen-words'
import { findQuestions, groupByTopic, type HelpQuestion } from './help-search'
import { ScreenMoment } from './screen-moment'

interface HelpQuestionsProps {
  questions: readonly HelpQuestion[]
  // What was typed into a search field. Empty shows every question by topic.
  search?: string
  words?: Partial<HelpWords> | undefined
  onRate?: ((questionId: string, didHelp: boolean) => void) | undefined
  // Tells the page what was read, so a message can carry it along.
  onTriedChange?: ((tried: HelpQuestionsTried) => void) | undefined
  style?: StyleProp<ViewStyle>
}

export function HelpQuestions({
  questions,
  search = '',
  words: passedWords,
  onRate,
  onTriedChange,
  style,
}: HelpQuestionsProps) {
  const styles = useStyles(createStyles)
  const words = useHelpWords(passedWords)
  const list = useHelpQuestions({ search, onRate, onTriedChange })

  const isSearching = search != ''
  const foundQuestions = findQuestions(questions, search)
  const isNothingFound = isSearching && foundQuestions.length == 0

  if (questions.length == 0 && isSearching == false) {
    return null
  }

  function showQuestion(question: HelpQuestion) {
    return (
      <Question
        isHelpful={list.helpfulIds.includes(question.id)}
        isOpen={question.id == list.openId}
        isUnhelpful={list.unhelpfulIds.includes(question.id)}
        key={question.id}
        question={question}
        search={search}
        words={words}
        onPress={list.pressQuestion}
        onRate={list.rate}
      />
    )
  }

  if (isSearching) {
    return (
      <View style={[isNothingFound && styles.wholeRoom, style]}>
        <View
          accessibilityLiveRegion="polite"
          style={isNothingFound && styles.wholeRoom}
        >
          {isNothingFound == false && (
            <Text style={styles.topic}>
              {words.answers(foundQuestions.length)}
            </Text>
          )}

          {isNothingFound && (
            <ScreenMoment
              line={words.noAnswersLine}
              size="small"
              title={words.noAnswers(search)}
            />
          )}
        </View>

        {foundQuestions.map(showQuestion)}
      </View>
    )
  }

  return (
    <View style={[styles.topics, style]}>
      {groupByTopic(questions).map(function showTopic(topic) {
        return (
          <View key={topic.name}>
            {topic.name != null && (
              <Text accessibilityRole="header" style={styles.topic}>
                {topic.name}
              </Text>
            )}
            {topic.questions.map(showQuestion)}
          </View>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    topics: {
      gap: 28,
    },
    topic: {
      marginBottom: 4,
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    wholeRoom: {
      flexGrow: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
