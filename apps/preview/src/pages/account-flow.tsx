import { EmailCodeScreen } from 'base-native/email-code-screen'
import { ForgotPasswordScreen } from 'base-native/forgot-password-screen'
import { NewPasswordScreen } from 'base-native/new-password-screen'
import { ScreenButton } from 'base-native/screen-button'
import { ScreenFrame } from 'base-native/screen-frame'
import { SignInScreen } from 'base-native/sign-in-screen'
import { SignUpScreen } from 'base-native/sign-up-screen'
import { useState } from 'react'

import copy from '@/copy/account-flow.json'
import { waitLikeANetwork } from '@/docs/example-app'

type AccountStep =
  | 'sign-in'
  | 'sign-up'
  | 'forgot-password'
  | 'email-code'
  | 'new-password'
  | 'home'

interface AccountFlowProps {
  startsAt: AccountStep
}

// The five account screens as one small app, so every link on them leads somewhere.
export function AccountFlow({ startsAt }: AccountFlowProps) {
  const [step, setStep] = useState(startsAt)
  const [email, setEmail] = useState(copy.email)
  const [hasMoved, setHasMoved] = useState(false)

  function openStep(nextStep: AccountStep) {
    setStep(nextStep)
    setHasMoved(true)
  }

  function openSignIn() {
    openStep('sign-in')
  }

  function openSignUp() {
    openStep('sign-up')
  }

  function openForgotPassword() {
    openStep('forgot-password')
  }

  function openEmailCode() {
    openStep('email-code')
  }

  function openHome() {
    openStep('home')
  }

  async function signIn(typed: { email: string; password: string }) {
    await waitLikeANetwork()

    if (typed.password != copy.rightPassword) {
      return { field: 'password', message: copy.wrongPassword }
    }

    openStep('home')

    return undefined
  }

  async function signUp(typed: { email: string }) {
    await waitLikeANetwork()
    setEmail(typed.email)
    openStep('email-code')
  }

  async function sendCode(typed: { email: string }) {
    await waitLikeANetwork()
    setEmail(typed.email)
    openStep('email-code')
  }

  async function checkCode(code: string) {
    await waitLikeANetwork()

    if (code != copy.rightCode) {
      return { message: copy.wrongCode }
    }

    openStep('new-password')

    return undefined
  }

  switch (step) {
    case 'sign-in':
      return (
        <SignInScreen
          defaultEmail={email}
          onApple={openHome}
          onForgotPassword={openForgotPassword}
          onGoogle={openHome}
          onPasskey={openHome}
          onSignIn={signIn}
          onSignUp={openSignUp}
        />
      )

    case 'sign-up':
      return (
        <SignUpScreen
          onApple={openHome}
          onBack={openSignIn}
          onGoogle={openHome}
          onSignIn={openSignIn}
          onSignUp={signUp}
        />
      )

    case 'forgot-password':
      return (
        <ForgotPasswordScreen
          autoFocus={hasMoved}
          defaultEmail={email}
          words={{ line: copy.codeLine, sendLink: copy.sendCode }}
          onBack={openSignIn}
          onSend={sendCode}
        />
      )

    case 'email-code':
      return (
        <EmailCodeScreen
          autoFocus={hasMoved}
          email={email}
          onBack={openForgotPassword}
          onChangeEmail={openForgotPassword}
          onCheck={checkCode}
          onResend={waitLikeANetwork}
        />
      )

    case 'new-password':
      return (
        <NewPasswordScreen
          autoFocus={hasMoved}
          onBack={openEmailCode}
          onDone={openHome}
          onSave={waitLikeANetwork}
        />
      )

    default:
      return (
        <ScreenFrame
          footer={
            <ScreenButton
              label={copy.again}
              variant="outline"
              onPress={openSignIn}
            />
          }
          line={copy.homeLine}
          title={copy.homeTitle}
        />
      )
  }
}
