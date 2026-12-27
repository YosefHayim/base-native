import { DirectionProvider } from 'base-native/direction'
import {
  type QuestionAnswers,
  QuestionsScreen,
  type QuestionsWords,
} from 'base-native/questions-screen'
import { useLocalSearchParams } from 'expo-router'
import { useWindowDimensions } from 'react-native'

import copy from '@/copy/questions-screen.json'
import boardCopy from '@/copy/team-board.json'
import { PhoneStage } from '@/docs/phone-stage'
import {
  boardQuestions,
  listBoardQuestions,
  TeamBoard,
} from '@/docs/team-board-example'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

function leaveScreen() {}

function drawBoard(answers: QuestionAnswers) {
  return <TeamBoard answers={answers} />
}

function drawHebrewBoard(answers: QuestionAnswers) {
  return <TeamBoard answers={answers} words={boardCopy.hebrew} />
}

export default function QuestionsLookRoute() {
  const { state, phone } = useLocalSearchParams<{
    state?: string
    phone?: string
  }>()

  const { height } = useWindowDimensions()

  let words: Partial<QuestionsWords> = copy.boardWords
  let questions = boardQuestions
  let preview = drawBoard
  let direction: 'ltr' | 'rtl' = 'ltr'
  let defaultAnswers: QuestionAnswers = {}
  let insets = { top: 47, bottom: 20 }

  // The drawn phone already keeps its camera and home bar free.
  if (phone != null) {
    insets = { top: 0, bottom: 0 }
  }

  if (state == 'hebrew') {
    words = copy.hebrew
    questions = listBoardQuestions(boardCopy.hebrew)
    preview = drawHebrewBoard
    direction = 'rtl'
  }

  if (state == 'ready' || state == 'waiting' || state == 'failed') {
    defaultAnswers = boardCopy.finishedAnswers
  }

  async function answer() {
    if (state == 'waiting') {
      await new Promise(function wait() {})
    }

    if (state == 'failed') {
      throw new Error('Network request failed')
    }
  }

  const screen = (
    <QuestionsScreen
      defaultAnswers={defaultAnswers}
      insets={insets}
      preview={preview}
      questions={questions}
      words={words}
      onBack={leaveScreen}
      onDone={answer}
    />
  )

  if (phone != null) {
    return <PhoneStage device="iphone">{screen}</PhoneStage>
  }

  if (direction == 'rtl') {
    return (
      <DirectionProvider direction="rtl" entrance="none" style={{ height }}>
        {screen}
      </DirectionProvider>
    )
  }

  return screen
}
