import { EmailCodeScreen } from 'touchmade/email-code-screen'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { SignUpScreen } from 'touchmade/sign-up-screen'
import copy from '@/copy/sign-up-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import { accountKitParts } from '@/walks/account-kit-parts'

const refuseUsedEmail = exampleApp.saysNo({
  field: 'email',
  message: copy.taken,
})

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const signUpScreenPlayground = createPlayground({
  control: SignUpScreen,
  apiRows: copy.api,
  otherKitParts: [
    ...accountKitParts,
    EmailCodeScreen,
    ForgotPasswordScreen,
    NewPasswordScreen,
    SignInScreen,
  ],
  importsByPath: { 'touchmade/sign-up-screen': { SignUpScreen } },
  isScreen: true,
  start: (
    <SignUpScreen
      ways={['apple']}
      onSignInWith={exampleApp.opensAnotherScreen}
      onPrivacy={exampleApp.opensAnotherScreen}
      onSignIn={exampleApp.opensAnotherScreen}
      onSignUp={refuseUsedEmail}
      onTerms={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    onSignUp: { type: 'examples', examples: listAnswers(refuseUsedEmail) },
    onSignIn: opensScreen,
    onTerms: opensScreen,
    onPrivacy: opensScreen,
    onSignInWith: opensScreen,
    onBack: opensScreen,
  },
})
