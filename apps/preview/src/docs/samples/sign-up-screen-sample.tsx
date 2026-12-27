import { SignUpScreen } from 'base-native/sign-up-screen'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function SignUpScreenSample() {
  return (
    <ScreenSample>
      <SignUpScreen onSignUp={exampleApp.saysYes} />
    </ScreenSample>
  )
}
