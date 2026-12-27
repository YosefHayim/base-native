import { useEffect, useState } from 'react'
import { CallScreen } from 'touchmade/call-screen'
import { IncomingCallScreen } from 'touchmade/incoming-call-screen'
import { PersonDrawing } from 'touchmade/person-drawing'
import { ProfileScreen } from 'touchmade/profile-screen'
import { StreakMap } from 'touchmade/streak-map'

import incomingCopy from '@/copy/incoming-call-screen.json'
import profileCopy from '@/copy/profile-screen.json'
import {
  NoaInHerStudio,
  noaCalling,
  YouAtHome,
} from '@/docs/call-pictures-example'
import { exampleApp } from '@/docs/example-app'
import { noa } from '@/docs/example-people'
import { FULL_PHONE_INSETS, PhoneStage } from '@/docs/phone-stage'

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

// Noa talks for a while and then listens, never for the same time twice.
function useTurnsInTalking(): boolean {
  const [isNoaTalking, setIsNoaTalking] = useState(true)

  useEffect(
    function takeTurns() {
      let shortestTurn = 1400

      if (isNoaTalking) {
        shortestTurn = 3400
      }

      const turn = setTimeout(
        function changeSpeaker() {
          setIsNoaTalking(isNoaTalking == false)
        },
        shortestTurn * (1 + Math.random()),
      )

      return function stopTurn() {
        clearTimeout(turn)
      }
    },
    [isNoaTalking],
  )

  return isNoaTalking
}

export function VideoCallPhone() {
  const isNoaTalking = useTurnsInTalking()
  const [startedAt] = useState(function readClock() {
    return Date.now()
  })
  const [isMuted, setIsMuted] = useState(false)
  const [isOnSpeaker, setIsOnSpeaker] = useState(true)
  const [isFilming, setIsFilming] = useState(true)
  let theirLevel = 0

  if (isNoaTalking) {
    theirLevel = 0.6
  }

  return (
    <PhoneStage device="iphone" hasLightSigns={true} isFull={true}>
      <CallScreen
        insets={FULL_PHONE_INSETS}
        muted={isMuted}
        person={{ name: 'Noa Levi' }}
        speaker={isOnSpeaker}
        startedAt={startedAt}
        status="connected"
        theirLevel={theirLevel}
        theirVideo={<NoaInHerStudio isTalking={isNoaTalking} />}
        video={isFilming}
        yourVideo={<YouAtHome />}
        onEnd={exampleApp.opensAnotherScreen}
        onFlipCamera={exampleApp.opensAnotherScreen}
        onMutedChange={setIsMuted}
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
        person={noaCalling}
        onAccept={exampleApp.opensAnotherScreen}
        onDecline={exampleApp.opensAnotherScreen}
        onReply={exampleApp.opensAnotherScreen}
        onSilence={exampleApp.opensAnotherScreen}
      />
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
        picture={<PersonDrawing name="Noa Levi" person={noa} size={80} />}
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
        onBack={exampleApp.opensAnotherScreen}
        onEdit={exampleApp.opensAnotherScreen}
        onShare={exampleApp.opensAnotherScreen}
      />
    </PhoneStage>
  )
}
