import { UnlockScreen } from 'touchmade/unlock-screen'

import copy from '@/copy/unlock-screen.json'

import { exampleApp } from '../example-app'
import { giveFace } from '../example-people'
import { ScreenSample } from './screen-sample'

export function UnlockScreenSample() {
  return (
    <ScreenSample>
      <UnlockScreen
        kind="pin"
        person={giveFace({ name: copy.person })}
        onUnlock={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
