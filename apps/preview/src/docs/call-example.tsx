import { useEffect, useState } from 'react'
import { CallScreen, type CallStatus } from 'touchmade/call-screen'

import copy from '@/copy/call-screen.json'

import { NoaInHerStudio, noaCalling, YouAtHome } from './call-pictures-example'
import { exampleApp } from './example-app'
import { InboxExample } from './inbox-example'
import { FULL_PHONE_INSETS } from './phone-stage'
import { ScreenPhone } from './screen-phone'

interface CallExampleProps {
  hasVideo: boolean
}

const ANSWER_MILLISECONDS = 2600
const VOICE_MILLISECONDS = 160
// Noa speaks, then you do, then nobody.
const THEIR_VOICE = [0.2, 0.7, 0.4, 0.9, 0.5, 0.1, 0, 0, 0, 0, 0, 0, 0, 0]
const YOUR_VOICE = [0, 0, 0, 0, 0, 0, 0.4, 0.7, 0.5, 0.8, 0.6, 0.5, 0.3, 0]
const TURNS_EACH = 4

// A call that is answered, spoken in and ended, over an app that goes on.
export function CallExample({ hasVideo }: CallExampleProps) {
  const [status, setStatus] = useState<CallStatus>('calling')
  const [startedAt, setStartedAt] = useState<number | undefined>()
  const [moment, setMoment] = useState(0)
  const [isSmall, setIsSmall] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isOnSpeaker, setIsOnSpeaker] = useState(false)
  const [isFilming, setIsFilming] = useState(true)
  const isConnected = status == 'connected'

  useEffect(
    function answerCall() {
      if (status != 'calling') {
        return undefined
      }

      const answering = setTimeout(function answer() {
        setStatus('connected')
        setStartedAt(Date.now())
      }, ANSWER_MILLISECONDS)

      return function stopRinging() {
        clearTimeout(answering)
      }
    },
    [status],
  )

  useEffect(
    function speak() {
      if (isConnected == false) {
        return undefined
      }

      const speaking = setInterval(function sayMore() {
        setMoment(function goOn(current) {
          return current + 1
        })
      }, VOICE_MILLISECONDS)

      return function stopSpeaking() {
        clearInterval(speaking)
      }
    },
    [isConnected],
  )

  const voicePlace = Math.floor(moment / TURNS_EACH) % THEIR_VOICE.length
  let yourLevel = 0
  let theirLevel = 0

  if (isConnected) {
    yourLevel = YOUR_VOICE[voicePlace] ?? 0
    theirLevel = THEIR_VOICE[voicePlace] ?? 0
  }

  const videos = {
    yourVideo: <YouAtHome />,
    theirVideo: isConnected && <NoaInHerStudio isTalking={theirLevel > 0} />,
  }

  function callAgain() {
    setStartedAt(undefined)
    setStatus('calling')
  }

  return (
    <ScreenPhone
      hasLightSigns={hasVideo && isSmall == false && status != 'ended'}
      hint={copy.hint}
      isFull={true}
    >
      <InboxExample insets={FULL_PHONE_INSETS} />
      <CallScreen
        insets={FULL_PHONE_INSETS}
        person={noaCalling}
        small={isSmall}
        startedAt={startedAt}
        status={status}
        theirLevel={theirLevel}
        yourLevel={yourLevel}
        onCallAgain={callAgain}
        onClose={callAgain}
        onEnd={function end() {
          setStatus('ended')
        }}
        muted={isMuted}
        speaker={isOnSpeaker}
        video={hasVideo && isFilming}
        onFlipCamera={exampleApp.opensAnotherScreen}
        onMutedChange={setIsMuted}
        onSmallChange={setIsSmall}
        onSpeakerChange={setIsOnSpeaker}
        {...(hasVideo && {
          yourVideo: videos.yourVideo,
          onVideoChange: setIsFilming,
        })}
        {...(hasVideo && isConnected && { theirVideo: videos.theirVideo })}
      />
    </ScreenPhone>
  )
}
