import { WelcomeScreen } from 'touchmade/welcome-screen'

import { loadWelcomePages } from '../data/welcome-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function WelcomePage({ insets, openScreen, goBack }: KitScreenProps) {
  const { loaded: pages, hasFailed, tryAgain } = useLoaded(loadWelcomePages)

  function handleStart() {
    openScreen('sign-up-screen')
  }

  function handleSignIn() {
    openScreen('sign-in-screen')
  }

  if (pages == null) {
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
    <WelcomeScreen
      insets={insets}
      pages={pages}
      onSignIn={handleSignIn}
      onStart={handleStart}
    />
  )
}
