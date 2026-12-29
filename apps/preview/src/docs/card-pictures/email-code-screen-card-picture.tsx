import { EmailCodeScreen } from 'touchmade/email-code-screen'

import copy from '@/copy/email-code-screen.json'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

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
