import { EmailCodeScreen } from 'touchmade/email-code-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import copy from './words.json'

export function EmailCodeScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <EmailCodeScreen
        autoFocus={false}
        email={copy.email}
        onBack={exampleApp.opensAnotherScreen}
        onCheck={exampleApp.saysYes}
        onResend={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
