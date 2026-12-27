import { SignInScreen } from 'base-native/sign-in-screen'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function SignInScreenSample() {
  return (
    <ScreenSample>
      <SignInScreen
        onForgotPassword={exampleApp.opensAnotherScreen}
        onSignIn={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
