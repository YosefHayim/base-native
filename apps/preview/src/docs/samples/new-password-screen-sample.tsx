import { NewPasswordScreen } from 'base-native/new-password-screen'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function NewPasswordScreenSample() {
  return (
    <ScreenSample>
      <NewPasswordScreen
        autoFocus={false}
        onBack={exampleApp.opensAnotherScreen}
        onSave={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
