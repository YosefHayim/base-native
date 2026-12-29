import { CheckEmailScreen } from 'touchmade/check-email-screen'

import copy from '@/copy/check-email-screen.json'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

export function CheckEmailScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <CheckEmailScreen
        email={copy.email}
        mail={copy.mail}
        onBack={exampleApp.opensAnotherScreen}
        onOpenMail={exampleApp.opensAnotherScreen}
        onResend={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
