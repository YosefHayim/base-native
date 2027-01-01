import { CallScreen } from 'touchmade/call-screen'

import copy from '@/copy/call-screen.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import {
  NoaInHerStudio,
  YouAtHome,
} from '@/docs/example-apps/call-pictures-example'
import { exampleApp } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'

export function CallScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <CallScreen
        person={giveFace({ name: copy.person })}
        theirVideo={<NoaInHerStudio />}
        yourVideo={<YouAtHome />}
        onEnd={exampleApp.opensAnotherScreen}
        onMutedChange={exampleApp.opensAnotherScreen}
        onVideoChange={exampleApp.opensAnotherScreen}
      />
    </ScreenCardPicture>
  )
}
