import { useState } from 'react'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { EmailCodeScreen } from 'touchmade/email-code-screen'
import { SignUpScreen } from 'touchmade/sign-up-screen'
import { SuccessScreen } from 'touchmade/success-screen'

import copy from '@/copy/first-screen.json'
import { useIsWakingUp } from '@/docs/component-page/stage/use-was-built-ahead'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'
import { usePageTheme } from '@/docs/theme/use-page-theme'

const RIGHT_CODE = '204060'
const TAKEN_EMAIL = 'taken@example.com'

const { result } = copy
const clayDesign = createDesign({ brand: '#b4532a', corners: 'round' })

// The app that the guide builds, with the same three screens and answers.
export function SignUpWalk() {
  const pageTheme = usePageTheme()
  const isWakingUp = useIsWakingUp()

  // The screen has a main title of its own, and a built page may have only one.
  if (isWakingUp) {
    return null
  }

  return (
    <DesignProvider colorMode={pageTheme} design={clayDesign}>
      <WalkSteps />
    </DesignProvider>
  )
}

function WalkSteps() {
  const [step, setStep] = useState<'sign-up' | 'code' | 'done'>('sign-up')
  const [email, setEmail] = useState('')

  async function signUp(newAccount: { email: string }) {
    await waitLikeANetwork()

    if (newAccount.email == TAKEN_EMAIL) {
      return { field: 'email', message: result.taken }
    }

    setEmail(newAccount.email)
    setStep('code')

    return undefined
  }

  async function checkCode(code: string) {
    await waitLikeANetwork()

    if (code != RIGHT_CODE) {
      return { message: result.wrongCode }
    }

    setStep('done')

    return undefined
  }

  function openSignUp() {
    setStep('sign-up')
  }

  switch (step) {
    case 'sign-up':
      return <SignUpScreen onSignUp={signUp} />

    case 'code':
      return (
        <EmailCodeScreen
          email={email}
          onBack={openSignUp}
          onCheck={checkCode}
          onResend={waitLikeANetwork}
        />
      )

    case 'done':
      return (
        <SuccessScreen
          line={result.doneLine}
          title={result.doneTitle}
          onDone={openSignUp}
        />
      )
  }
}
