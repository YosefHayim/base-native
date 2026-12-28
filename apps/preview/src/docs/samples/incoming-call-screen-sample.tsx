import { IncomingCallScreen } from 'touchmade/incoming-call-screen'

import copy from '@/copy/incoming-call-screen.json'

import { exampleApp } from '../example-app'
import { giveFace } from '../example-people'
import { ScreenSample } from './screen-sample'

export function IncomingCallScreenSample() {
  return (
    <ScreenSample>
      <IncomingCallScreen
        callId="noa-calls"
        note={copy.note}
        person={giveFace({ name: copy.person })}
        onAccept={exampleApp.opensAnotherScreen}
        onDecline={exampleApp.opensAnotherScreen}
      />
    </ScreenSample>
  )
}
