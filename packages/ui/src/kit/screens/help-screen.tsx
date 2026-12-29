import { HelpScreen } from 'touchmade/help-screen'

import { loadHelpQuestions, rateAnswer } from '../data/help-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function HelpPage({ insets, openScreen, goBack }: KitScreenProps) {
  const {
    loaded: questions,
    hasFailed,
    tryAgain,
  } = useLoaded(loadHelpQuestions)

  function handleContact() {
    openScreen('feedback-screen')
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
    <HelpScreen
      insets={insets}
      questions={questions}
      onBack={goBack}
      onContact={handleContact}
      onRate={rateAnswer}
    />
  )
}
