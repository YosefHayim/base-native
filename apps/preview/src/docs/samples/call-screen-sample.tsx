import { CallScreen } from 'touchmade/call-screen'

import copy from '@/copy/call-screen.json'

import { NoaInHerStudio, YouAtHome } from '../call-pictures-example'
import { exampleApp } from '../example-app'
import { giveFace } from '../example-people'
import { ScreenSample } from './screen-sample'

export function CallScreenSample() {
  return (
    <ScreenSample>
      <CallScreen
        person={giveFace({ name: copy.person })}
        theirVideo={<NoaInHerStudio />}
        yourVideo={<YouAtHome />}
        onEnd={exampleApp.opensAnotherScreen}
        onMutedChange={exampleApp.opensAnotherScreen}
        onVideoChange={exampleApp.opensAnotherScreen}
      />
    </ScreenSample>
  )
}
