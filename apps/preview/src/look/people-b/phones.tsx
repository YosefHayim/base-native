import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { CallScreen } from 'touchmade/call-screen'
import { IncomingCallScreen } from 'touchmade/incoming-call-screen'
import { ProfileScreen } from 'touchmade/profile-screen'
import { StreakMap } from 'touchmade/streak-map'

import incomingCopy from '@/copy/incoming-call-screen.json'
import profileCopy from '@/copy/profile-screen.json'
import { FULL_PHONE_INSETS, PhoneStage } from '@/docs/phone-stage'

import { NoaOnCall, YouOnCall } from './call-pictures'
import { NOA } from './person'
import { Portrait } from './portrait'
import { useSpeech } from './speech'

const CALLER = { name: 'Noa Levi' }
const TALKED_MILLISECONDS = 724_000
const PROFILE_PICTURE_SIDE = 80
const CALLER_PICTURE_SIDE = 124
// Where the kit's own screen puts the caller's face.
const CALLER_PICTURE_TOP = 343.5
const PHONE_SCREEN_WIDTH = 390

const HOURS_AT_THE_WHEEL = listHoursAtTheWheel()

// Four months of the same uneven weeks as in the docs.
function listHoursAtTheWheel() {
  const hours: Record<string, number> = {}

  for (const month of ['02', '03', '04', '05']) {
    for (const [place, amount] of profileCopy.days.hours.entries()) {
      const date = String(place + 1).padStart(2, '0')

      if (place < 30) {
        hours[`2027-${month}-${date}`] = amount
      }
    }
  }

  return hours
}

function doNothing() {}

function answerNothing() {
  return undefined
}

export function VideoCallPhone() {
  const speech = useSpeech()
  const [startedAt, setStartedAt] = useState<number | undefined>()
  const [isMuted, setIsMuted] = useState(false)
  const [isOnSpeaker, setIsOnSpeaker] = useState(true)
  const [isFilming, setIsFilming] = useState(true)
  const [isSmall, setIsSmall] = useState(false)

  useEffect(function startInThePast() {
    setStartedAt(Date.now() - TALKED_MILLISECONDS)
  }, [])

  return (
    <PhoneStage device="iphone" hasLightSigns={true} isFull={true}>
      <CallScreen
        insets={FULL_PHONE_INSETS}
        muted={isMuted}
        person={CALLER}
        small={isSmall}
        speaker={isOnSpeaker}
        startedAt={startedAt}
        theirLevel={speech.loudness}
        theirVideo={<NoaOnCall spokenShape={speech.shape} />}
        video={isFilming}
        yourVideo={<YouOnCall />}
        onEnd={doNothing}
        onFlipCamera={doNothing}
        onMutedChange={setIsMuted}
        onSmallChange={setIsSmall}
        onSpeakerChange={setIsOnSpeaker}
        onVideoChange={setIsFilming}
      />
    </PhoneStage>
  )
}

interface PhoneProps {
  isDark: boolean
}

export function IncomingCallPhone({ isDark }: PhoneProps) {
  return (
    <PhoneStage device="iphone" hasLightSigns={isDark} isFull={true}>
      <IncomingCallScreen
        callId="noa-calls"
        insets={FULL_PHONE_INSETS}
        note={incomingCopy.note}
        person={CALLER}
        onAccept={answerNothing}
        onDecline={doNothing}
        onReply={answerNothing}
        onSilence={doNothing}
      />
      <View style={looks.callerPicture}>
        <Portrait blinks={true} person={NOA} side={CALLER_PICTURE_SIDE} />
      </View>
    </PhoneStage>
  )
}

export function ProfilePhone({ isDark }: PhoneProps) {
  return (
    <PhoneStage device="iphone" hasLightSigns={isDark} isFull={true}>
      <ProfileScreen
        insets={FULL_PHONE_INSETS}
        numbers={profileCopy.numbers}
        person={profileCopy.person}
        picture={<Portrait person={NOA} side={PROFILE_PICTURE_SIDE} />}
        sections={[
          {
            id: 'days',
            title: profileCopy.days.title,
            children: (
              <StreakMap
                days={HOURS_AT_THE_WHEEL}
                label={profileCopy.days.label}
                size="md"
              />
            ),
          },
        ]}
        onBack={doNothing}
        onEdit={doNothing}
        onShare={doNothing}
      />
    </PhoneStage>
  )
}

const looks = StyleSheet.create({
  callerPicture: {
    position: 'absolute',
    pointerEvents: 'none',
    top: CALLER_PICTURE_TOP,
    left: (PHONE_SCREEN_WIDTH - CALLER_PICTURE_SIDE) / 2,
  },
})
