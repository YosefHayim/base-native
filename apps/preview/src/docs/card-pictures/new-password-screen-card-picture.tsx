import { NewPasswordScreen } from 'touchmade/new-password-screen'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

export function NewPasswordScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <NewPasswordScreen
        autoFocus={false}
        onBack={exampleApp.opensAnotherScreen}
        onSave={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
