import { EmailCodeScreen } from 'base-native/email-code-screen'

import copy from '@/copy/email-code-screen.json'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function EmailCodeScreenSample() {
  return (
    <ScreenSample>
      <EmailCodeScreen
        autoFocus={false}
        email={copy.email}
        onBack={exampleApp.opensAnotherScreen}
        onCheck={exampleApp.saysYes}
        onResend={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
