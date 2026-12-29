import { IncomingCallScreen } from 'touchmade/incoming-call-screen'

import copy from '@/copy/incoming-call-screen.json'

import { exampleApp } from '../example-app'
import { giveFace } from '../example-people'
import { ScreenCardPicture } from './screen-card-picture'

export function IncomingCallScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <IncomingCallScreen
        callId="noa-calls"
        note={copy.note}
        person={giveFace({ name: copy.person })}
        onAccept={exampleApp.opensAnotherScreen}
        onDecline={exampleApp.opensAnotherScreen}
      />
    </ScreenCardPicture>
  )
}
