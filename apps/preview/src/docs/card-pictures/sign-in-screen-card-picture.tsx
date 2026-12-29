import { SignInScreen } from 'touchmade/sign-in-screen'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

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
