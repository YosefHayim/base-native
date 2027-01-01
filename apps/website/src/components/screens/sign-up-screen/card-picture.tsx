import { SignUpScreen } from 'touchmade/sign-up-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'

export function SignUpScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <SignUpScreen onSignUp={exampleApp.saysYes} />
    </ScreenCardPicture>
  )
}
