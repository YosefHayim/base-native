import { ForgotPasswordScreen } from 'base-native/forgot-password-screen'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function ForgotPasswordScreenSample() {
  return (
    <ScreenSample>
      <ForgotPasswordScreen
        autoFocus={false}
        onBack={exampleApp.opensAnotherScreen}
        onSend={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
