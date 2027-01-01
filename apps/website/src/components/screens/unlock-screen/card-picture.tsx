import { UnlockScreen } from 'touchmade/unlock-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import copy from './words.json'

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
