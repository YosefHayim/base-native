import { EmailCodeScreen } from 'touchmade/email-code-screen'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { SignUpScreen } from 'touchmade/sign-up-screen'
import copy from '@/copy/email-code-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import { accountKitParts } from '@/walks/account-kit-parts'

const refuseCode = exampleApp.saysNo({ message: copy.wrongCode })

export const emailCodeScreenPlayground = createPlayground({
  control: EmailCodeScreen,
  apiRows: copy.api,
  otherKitParts: [
    ...accountKitParts,
    ForgotPasswordScreen,
    NewPasswordScreen,
    SignInScreen,
    SignUpScreen,
  ],
  importsByPath: { 'touchmade/email-code-screen': { EmailCodeScreen } },
  isScreen: true,
  start: (
    <EmailCodeScreen
      autoFocus={false}
      email={copy.email}
      onBack={exampleApp.opensAnotherScreen}
      onChangeEmail={exampleApp.opensAnotherScreen}
      onCheck={refuseCode}
      onResend={exampleApp.saysYes}
    />
  ),
  leavesOut: ['autoFocus'],
  kinds: {
    codeLength: { type: 'number', least: 4, most: 8, step: 1 },
    resendSeconds: { type: 'number', least: 5, most: 60, step: 1 },
    onCheck: { type: 'examples', examples: listAnswers(refuseCode) },
    onChangeEmail: { type: 'handler', handler: exampleApp.opensAnotherScreen },
    onBack: { type: 'handler', handler: exampleApp.opensAnotherScreen },
  },
})
