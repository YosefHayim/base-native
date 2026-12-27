import { useState } from 'react'
import { CallScreen } from 'touchmade/call-screen'

import { FULL_PHONE_INSETS, PhoneStage } from '@/docs/phone-stage'

import { LivingPerson } from './living-person'
import { noa, you } from './people'
import { HOME_SIZE, Home, STUDIO_SIZE, Studio } from './rooms'

const CALL_STARTED = Date.now() - 252_000

function doNothing() {}

// The kit's own call screen, with two people in place of the cameras.
export function VideoCall() {
  const [isMuted, setIsMuted] = useState(false)
  const [isFilming, setIsFilming] = useState(true)
  const [isSmall, setIsSmall] = useState(false)

  return (
    <PhoneStage device="iphone" hasLightSigns={true} isFull={true}>
      <CallScreen
        insets={FULL_PHONE_INSETS}
        muted={isMuted}
        person={{ name: 'Noa Levi' }}
        small={isSmall}
        startedAt={CALL_STARTED}
        status="connected"
        theirVideo={<NoaOnCamera />}
        video={isFilming}
        yourVideo={<YouOnCamera />}
        onEnd={doNothing}
        onFlipCamera={doNothing}
        onMutedChange={setIsMuted}
        onSmallChange={setIsSmall}
        onVideoChange={setIsFilming}
      />
    </PhoneStage>
  )
}

export function NoaOnCamera() {
  return (
    <LivingPerson
      boldness={0.72}
      isTalking={true}
      left={-52}
      person={noa}
      pictureHeight={STUDIO_SIZE.height}
      pictureWidth={STUDIO_SIZE.width}
      scale={2.14}
      top={250}
    >
      <Studio />
    </LivingPerson>
  )
}

export function YouOnCamera() {
  return (
    <LivingPerson
      boldness={1.15}
      isTalking={false}
      left={-15}
      person={you}
      pictureHeight={HOME_SIZE.height}
      pictureWidth={HOME_SIZE.width}
      scale={0.64}
      top={14}
    >
      <Home />
    </LivingPerson>
  )
}
