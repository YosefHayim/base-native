import { SignUpScreen } from 'base-native/sign-up-screen'

import copy from '@/copy/sign-up-screen.json'

import { exampleApp, listAnswers } from '../example-app'
import { createPlayground } from '../playground-section/playground'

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
  importsByPath: { 'base-native/sign-up-screen': { SignUpScreen } },
  isScreen: true,
  start: (
    <SignUpScreen
      onApple={exampleApp.opensAnotherScreen}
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
    onApple: opensScreen,
    onGoogle: opensScreen,
    onBack: opensScreen,
  },
})
