import { CheckEmailScreen } from 'touchmade/check-email-screen'

import copy from '@/copy/check-email-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { ScreenPhone } from '@/docs/stages/screen-phone'

export function CheckEmailScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <CheckEmailScreen
        email={copy.email}
        mail={copy.mail}
        resendSeconds={3}
        onBack={exampleApp.opensAnotherScreen}
        onChangeEmail={exampleApp.opensAnotherScreen}
        onOpenMail={exampleApp.opensAnotherScreen}
        onResend={exampleApp.saysYes}
      />
    </ScreenPhone>
  )
}
