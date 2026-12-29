import { UnlockScreen } from 'touchmade/unlock-screen'

import copy from '@/copy/unlock-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'

import { RowPhone } from './row-phone'

export function UnlockPhone() {
  return (
    <RowPhone device="android">
      <UnlockScreen
        kind="pin"
        person={{ name: copy.person }}
        onNotMe={exampleApp.opensAnotherScreen}
        onUnlock={exampleApp.saysYes}
        onUsePassword={exampleApp.opensAnotherScreen}
      />
    </RowPhone>
  )
}
