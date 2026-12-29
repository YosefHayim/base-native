import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'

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
