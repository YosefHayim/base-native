import { useEffect, useState } from 'react'
import { CallScreen } from 'touchmade/call-screen'
import { softPeople } from 'touchmade/people-soft'

import { NoaInHerStudio, YouAtHome } from '@/docs/call-pictures-example'
import { exampleApp } from '@/docs/example-app'
import { FULL_PHONE_INSETS } from '@/docs/phone-stage'

const SHORTEST_TURN = 3200
const LONGEST_TURN = 7600
const SHORTEST_SILENCE = 1400
const LONGEST_SILENCE = 3600

// Noa talks for a while and then listens, never for the same time twice.
export function VideoCall() {
  const [isNoaTalking, setIsNoaTalking] = useState(true)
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

  useEffect(
    function takeTurns() {
      const turn = setTimeout(function changeSpeaker() {
        setIsNoaTalking(isNoaTalking == false)
      }, pickTurnLength(isNoaTalking))

      return function stopTurn() {
        clearTimeout(turn)
      }
    },
    [isNoaTalking],
  )

  return (
    <CallScreen
      insets={FULL_PHONE_INSETS}
      muted={isMuted}
      person={{ name: 'Noa Levi' }}
      speaker={isOnSpeaker}
      startedAt={startedAt}
      status="connected"
      theirLevel={theirLevel}
      theirVideo={
        <NoaInHerStudio isTalking={isNoaTalking} people={softPeople} />
      }
      video={isFilming}
      yourVideo={<YouAtHome people={softPeople} />}
      onEnd={exampleApp.opensAnotherScreen}
      onFlipCamera={exampleApp.opensAnotherScreen}
      onMutedChange={setIsMuted}
      onSpeakerChange={setIsOnSpeaker}
      onVideoChange={setIsFilming}
    />
  )
}

function pickTurnLength(isTalking: boolean): number {
  if (isTalking) {
    return SHORTEST_TURN + Math.random() * (LONGEST_TURN - SHORTEST_TURN)
  }

  return SHORTEST_SILENCE + Math.random() * (LONGEST_SILENCE - SHORTEST_SILENCE)
}
