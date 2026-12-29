import { SignInScreen } from 'touchmade/sign-in-screen'

import { signIn } from '../data/sign-in-screen'
import type { KitScreenProps } from '../kit-types'

export function SignInPage({ insets, openScreen, goBack }: KitScreenProps) {
  async function handleSignIn(typed: { email: string; password: string }) {
    const problem = await signIn(typed)

    if (problem == null) {
      openScreen('dashboard-screen')
    }

    return problem
  }

  function handleForgotPassword() {
    openScreen('forgot-password-screen')
  }

  function handleSignUp() {
    openScreen('sign-up-screen')
  }

  return (
    <SignInScreen
      insets={insets}
      onBack={goBack}
      onForgotPassword={handleForgotPassword}
      onSignIn={handleSignIn}
      onSignUp={handleSignUp}
    />
  )
}
