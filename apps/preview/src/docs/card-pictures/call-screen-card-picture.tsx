import { CallScreen } from 'touchmade/call-screen'

import copy from '@/copy/call-screen.json'

import { NoaInHerStudio, YouAtHome } from '../call-pictures-example'
import { exampleApp } from '../example-app'
import { giveFace } from '../example-people'
import { ScreenCardPicture } from './screen-card-picture'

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
