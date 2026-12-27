import { IncomingCallScreen } from 'base-native/incoming-call-screen'

import copy from '@/copy/incoming-call-screen.json'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function IncomingCallScreenSample() {
  return (
    <ScreenSample>
      <IncomingCallScreen
        callId="noa-calls"
        note={copy.note}
        person={{ name: copy.person }}
        onAccept={exampleApp.opensAnotherScreen}
        onDecline={exampleApp.opensAnotherScreen}
      />
    </ScreenSample>
  )
}
