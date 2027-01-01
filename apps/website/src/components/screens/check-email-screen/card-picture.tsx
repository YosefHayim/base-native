import { CheckEmailScreen } from 'touchmade/check-email-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import copy from './words.json'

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
