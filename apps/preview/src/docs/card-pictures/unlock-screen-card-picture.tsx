import { UnlockScreen } from 'touchmade/unlock-screen'

import copy from '@/copy/unlock-screen.json'

import { exampleApp } from '../example-app'
import { giveFace } from '../example-people'
import { ScreenCardPicture } from './screen-card-picture'

export function UnlockScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <UnlockScreen
        kind="pin"
        person={giveFace({ name: copy.person })}
        onUnlock={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
