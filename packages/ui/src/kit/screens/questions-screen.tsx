import {
  type QuestionAnswers,
  QuestionsScreen,
} from 'touchmade/questions-screen'

import { loadQuestions, saveAnswers } from '../data/questions-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function QuestionsPage({ insets, openScreen, goBack }: KitScreenProps) {
  const { loaded: questions, hasFailed, tryAgain } = useLoaded(loadQuestions)

  async function handleDone(answers: QuestionAnswers) {
    await saveAnswers(answers)
    openScreen('dashboard-screen')
  }

  if (questions == null) {
    return (
      <WaitingScreen
        hasFailed={hasFailed}
        insets={insets}
        onBack={goBack}
        onRetry={tryAgain}
      />
    )
  }

  return (
    <QuestionsScreen
      autoFocus={false}
      insets={insets}
      questions={questions}
      onBack={goBack}
      onDone={handleDone}
    />
  )
}
