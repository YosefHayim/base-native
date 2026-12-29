import { SignUpScreen } from 'touchmade/sign-up-screen'

import { rememberEmail } from '../data/email-code-screen'
import { type NewAccount, signUp } from '../data/sign-up-screen'
import type { KitScreenProps } from '../kit-types'

export function SignUpPage({ insets, openScreen, goBack }: KitScreenProps) {
  async function handleSignUp(newAccount: NewAccount) {
    const problem = await signUp(newAccount)

    if (problem == null) {
      rememberEmail(newAccount.email)
      openScreen('email-code-screen')
    }

    return problem
  }

  function handleSignIn() {
    openScreen('sign-in-screen')
  }

  function handleLegalText() {
    openScreen('legal-screen')
  }

  return (
    <SignUpScreen
      insets={insets}
      onBack={goBack}
      onPrivacy={handleLegalText}
      onSignIn={handleSignIn}
      onSignUp={handleSignUp}
      onTerms={handleLegalText}
    />
  )
}
