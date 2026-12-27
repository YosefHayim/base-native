import { SignInScreen } from 'base-native/sign-in-screen'

import copy from '@/copy/sign-in-screen.json'
import en from '@/en.json'

import { exampleApp, listAnswers } from '../example-app'
import { createPlayground } from '../playground-section/playground'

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
  importsByPath: { 'base-native/sign-in-screen': { SignInScreen } },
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
