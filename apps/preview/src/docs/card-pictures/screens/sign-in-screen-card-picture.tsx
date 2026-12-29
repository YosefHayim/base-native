import { SignInScreen } from 'touchmade/sign-in-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'

export function SignInScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <SignInScreen
        onForgotPassword={exampleApp.opensAnotherScreen}
        onSignIn={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
