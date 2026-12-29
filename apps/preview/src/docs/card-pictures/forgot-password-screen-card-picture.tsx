import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

export function ForgotPasswordScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <ForgotPasswordScreen
        autoFocus={false}
        onBack={exampleApp.opensAnotherScreen}
        onSend={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
