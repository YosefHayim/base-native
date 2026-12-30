import { CallScreen } from 'touchmade/call-screen'

import copy from '@/copy/incoming-call-screen.json'
import {
  NoaInHerStudio,
  YouAtHome,
} from '@/docs/example-apps/call-pictures-example'
import { exampleApp } from '@/docs/example-apps/example-app'

export function CallTry() {
  return (
    <CallScreen
      person={{ name: copy.person }}
      theirVideo={<NoaInHerStudio />}
      yourVideo={<YouAtHome />}
      onEnd={exampleApp.opensAnotherScreen}
      onFlipCamera={exampleApp.opensAnotherScreen}
    />
  )
}
