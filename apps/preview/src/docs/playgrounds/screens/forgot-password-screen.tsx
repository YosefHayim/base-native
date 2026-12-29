import { EmailCodeScreen } from 'touchmade/email-code-screen'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { SignUpScreen } from 'touchmade/sign-up-screen'
import copy from '@/copy/forgot-password-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import { accountKitParts } from '@/walks/account-kit-parts'

const refuseManyTries = exampleApp.saysNo({ message: copy.tooManyTries })

export const forgotPasswordScreenPlayground = createPlayground({
  control: ForgotPasswordScreen,
  apiRows: copy.api,
  otherKitParts: [
    ...accountKitParts,
    EmailCodeScreen,
    NewPasswordScreen,
    SignInScreen,
    SignUpScreen,
  ],
  importsByPath: {
    'touchmade/forgot-password-screen': { ForgotPasswordScreen },
  },
  isScreen: true,
  start: (
    <ForgotPasswordScreen
      autoFocus={false}
      defaultEmail={copy.mistypedEmail}
      onBack={exampleApp.opensAnotherScreen}
      onSend={exampleApp.saysYes}
    />
  ),
  leavesOut: ['autoFocus'],
  kinds: {
    onSend: { type: 'examples', examples: listAnswers(refuseManyTries) },
    onBack: { type: 'handler', handler: exampleApp.opensAnotherScreen },
  },
})
