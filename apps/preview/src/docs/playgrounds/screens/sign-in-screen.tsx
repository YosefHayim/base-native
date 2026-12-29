import { EmailCodeScreen } from 'touchmade/email-code-screen'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { SignUpScreen } from 'touchmade/sign-up-screen'
import copy from '@/copy/sign-in-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { accountKitParts } from '@/walks/account-kit-parts'

const refusePassword = exampleApp.saysNo({
  field: 'password',
  message: copy.problem,
})

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const signInScreenPlayground = createPlayground({
  control: SignInScreen,
  apiRows: copy.api,
  otherKitParts: [
    ...accountKitParts,
    EmailCodeScreen,
    ForgotPasswordScreen,
    NewPasswordScreen,
    SignUpScreen,
  ],
  importsByPath: { 'touchmade/sign-in-screen': { SignInScreen } },
  isScreen: true,
  start: (
    <SignInScreen
      defaultEmail={copy.email}
      onApple={exampleApp.opensAnotherScreen}
      onForgotPassword={exampleApp.opensAnotherScreen}
      onGoogle={exampleApp.opensAnotherScreen}
      onSignIn={refusePassword}
      onSignUp={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    onSignIn: { type: 'examples', examples: listAnswers(refusePassword) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onForgotPassword: opensScreen,
    onSignUp: opensScreen,
    onApple: opensScreen,
    onGoogle: opensScreen,
    onPasskey: opensScreen,
    onBack: opensScreen,
  },
})
