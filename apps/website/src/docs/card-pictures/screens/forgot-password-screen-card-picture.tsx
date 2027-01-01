import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'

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
