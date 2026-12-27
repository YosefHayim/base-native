import { EmailCodeScreen } from 'base-native/email-code-screen'

import copy from '@/copy/email-code-screen.json'

import { exampleApp, listAnswers } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const refuseCode = exampleApp.saysNo({ message: copy.wrongCode })

export const emailCodeScreenPlayground = createPlayground({
  control: EmailCodeScreen,
  apiRows: copy.api,
  importsByPath: { 'base-native/email-code-screen': { EmailCodeScreen } },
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
