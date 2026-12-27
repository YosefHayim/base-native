import { CheckEmailScreen } from 'base-native/check-email-screen'

import copy from '@/copy/check-email-screen.json'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function CheckEmailScreenSample() {
  return (
    <ScreenSample>
      <CheckEmailScreen
        email={copy.email}
        mail={copy.mail}
        onBack={exampleApp.opensAnotherScreen}
        onOpenMail={exampleApp.opensAnotherScreen}
        onResend={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
