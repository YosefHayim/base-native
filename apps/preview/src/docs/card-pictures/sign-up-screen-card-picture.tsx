import { SignUpScreen } from 'touchmade/sign-up-screen'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

export function SignUpScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <SignUpScreen onSignUp={exampleApp.saysYes} />
    </ScreenCardPicture>
  )
}
