import { useState } from 'react'
import { View } from 'react-native'
import { CallScreen } from 'touchmade/call-screen'
import { IncomingCallScreen } from 'touchmade/incoming-call-screen'
import { PersonDrawing, PersonOnCall } from 'touchmade/person-drawing'
import { ProfileScreen } from 'touchmade/profile-screen'

import copy from '@/copy/profile-screen.json'
import { exampleApp } from '@/docs/example-app'
import { noa, you } from '@/docs/example-people'
import { FULL_PHONE_INSETS, PhoneStage } from '@/docs/phone-stage'

import { Home, Studio } from './rooms'

const NOA = 'Noa Levi'
const CALL_STARTED = Date.now() - 252_000

export function VideoCall() {
  const [isMuted, setIsMuted] = useState(false)
  const [isFilming, setIsFilming] = useState(true)
  const [isSmall, setIsSmall] = useState(false)

  return (
    <View testID="call">
      <PhoneStage device="iphone" hasLightSigns={true} isFull={true}>
        <CallScreen
          insets={FULL_PHONE_INSETS}
          muted={isMuted}
          person={{ name: NOA }}
          small={isSmall}
          startedAt={CALL_STARTED}
          status="connected"
          theirVideo={
            <PersonOnCall
              name={NOA}
              person={noa}
              room={<Studio />}
              talking={true}
            />
          }
          video={isFilming}
          yourVideo={
            <PersonOnCall
              frame="tile"
              name="You"
              person={you}
              room={<Home />}
            />
          }
          onEnd={exampleApp.opensAnotherScreen}
          onFlipCamera={exampleApp.opensAnotherScreen}
          onMutedChange={setIsMuted}
          onSmallChange={setIsSmall}
          onVideoChange={setIsFilming}
        />
      </PhoneStage>
    </View>
  )
}

interface PhoneProps {
  hasLightSigns?: boolean
}

export function IncomingCall({ hasLightSigns = false }: PhoneProps) {
  return (
    <PhoneStage device="iphone" hasLightSigns={hasLightSigns} isFull={true}>
      <IncomingCallScreen
        callId="noa-calls"
        insets={FULL_PHONE_INSETS}
        note="Second call today"
        person={{
          name: NOA,
          portrait: (
            <PersonDrawing blinks={true} name={NOA} person={noa} size={128} />
          ),
        }}
        onAccept={exampleApp.opensAnotherScreen}
        onDecline={exampleApp.opensAnotherScreen}
        onReply={exampleApp.opensAnotherScreen}
        onSilence={exampleApp.opensAnotherScreen}
      />
    </PhoneStage>
  )
}

export function Profile({ hasLightSigns = false }: PhoneProps) {
  return (
    <PhoneStage device="iphone" hasLightSigns={hasLightSigns} isFull={true}>
      <ProfileScreen
        insets={FULL_PHONE_INSETS}
        numbers={copy.numbers}
        person={copy.person}
        picture={
          <PersonDrawing blinks={true} name={NOA} person={noa} size={80} />
        }
        sections={[]}
        onBack={exampleApp.opensAnotherScreen}
        onEdit={exampleApp.opensAnotherScreen}
        onShare={exampleApp.opensAnotherScreen}
      />
    </PhoneStage>
  )
}
