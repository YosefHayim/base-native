import { CheckEmailScreen } from 'touchmade/check-email-screen'

import copy from '@/copy/check-email-screen.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'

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
