import { UnlockScreen } from 'base-native/unlock-screen'

import copy from '@/copy/unlock-screen.json'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function UnlockScreenSample() {
  return (
    <ScreenSample>
      <UnlockScreen
        kind="pin"
        person={{ name: copy.person }}
        onUnlock={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
