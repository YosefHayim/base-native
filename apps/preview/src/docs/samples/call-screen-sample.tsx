import { CallScreen } from 'base-native/call-screen'

import copy from '@/copy/call-screen.json'

import { NoaInHerStudio, YouAtHome } from '../call-pictures-example'
import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function CallScreenSample() {
  return (
    <ScreenSample>
      <CallScreen
        person={{ name: copy.person }}
        theirVideo={<NoaInHerStudio />}
        yourVideo={<YouAtHome />}
        onEnd={exampleApp.opensAnotherScreen}
        onMutedChange={exampleApp.opensAnotherScreen}
        onVideoChange={exampleApp.opensAnotherScreen}
      />
    </ScreenSample>
  )
}
