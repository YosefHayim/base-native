import { EmailCodeScreen } from 'touchmade/email-code-screen'

import copy from '@/copy/email-code-screen.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'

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
