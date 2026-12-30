import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { QuestionProgressPieces } from './question-progress-parts'
import {
  type QuestionsWords,
  useQuestionsWords,
} from './questions-screen-words'

interface QuestionProgressProps {
  questions: readonly { id: string }[]
  // The place of the question in sight, counted from 0.
  now: number
  words?: Partial<QuestionsWords> | undefined
  style?: StyleProp<ViewStyle>
}

// A short piece of line for every question, filled up to the one in sight.
export function QuestionProgress({
  questions,
  now,
  words: passedWords,
  style,
}: QuestionProgressProps) {
  const styles = useStyles(createStyles)
  const words = useQuestionsWords(passedWords)

  if (questions.length == 0) {
    return null
  }

  return (
    <QuestionProgressPieces
      label={words.progress}
      now={now}
      pieceStyle={styles.progressPiece}
      questions={questions}
      reachedStyle={styles.reachedPiece}
      style={[styles.progress, style]}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    progress: {
      flexDirection: 'row',
      gap: 4,
    },
    progressPiece: {
      flex: 1,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: design.border,
    },
    reachedPiece: {
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
