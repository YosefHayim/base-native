import { IncomingCallScreen } from 'touchmade/incoming-call-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import copy from './words.json'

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
