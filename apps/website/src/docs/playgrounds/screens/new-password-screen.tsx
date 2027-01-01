import { EmailCodeScreen } from 'touchmade/email-code-screen'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { SignUpScreen } from 'touchmade/sign-up-screen'
import copy from '@/copy/new-password-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { accountKitParts } from '@/walks/account-kit-parts'

const refuseUsedPassword = exampleApp.saysNo({
  field: 'password',
  message: copy.usedBefore,
})

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const newPasswordScreenPlayground = createPlayground({
  control: NewPasswordScreen,
  apiRows: copy.api,
  otherKitParts: [
    ...accountKitParts,
    EmailCodeScreen,
    ForgotPasswordScreen,
    SignInScreen,
    SignUpScreen,
  ],
  importsByPath: { 'touchmade/new-password-screen': { NewPasswordScreen } },
  isScreen: true,
  start: (
    <NewPasswordScreen
      autoFocus={false}
      onBack={exampleApp.opensAnotherScreen}
      onDone={exampleApp.opensAnotherScreen}
      onSave={exampleApp.saysYes}
    />
  ),
  leavesOut: ['autoFocus'],
  kinds: {
    onSave: { type: 'examples', examples: listAnswers(refuseUsedPassword) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.germanWords,
      },
    },
    onDone: opensScreen,
    onBack: opensScreen,
  },
})
