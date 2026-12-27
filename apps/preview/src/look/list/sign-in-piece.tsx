import { SignInScreen } from 'touchmade/sign-in-screen'

import { exampleApp } from '@/docs/example-app'

export function SignInPiece() {
  return (
    <SignInScreen
      onApple={exampleApp.opensAnotherScreen}
      onForgotPassword={exampleApp.opensAnotherScreen}
      onGoogle={exampleApp.opensAnotherScreen}
      onSignIn={exampleApp.saysYes}
      onSignUp={exampleApp.opensAnotherScreen}
    />
  )
}
