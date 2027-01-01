import { useEffect, useEffectEvent, useState } from 'react'
import { CallScreen, type CallStatus } from 'touchmade/call-screen'
import type { CallKind } from 'touchmade/incoming-call-screen'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'

import {
  type Person,
  showTheirCamera,
  yourCamera,
  yourTable,
} from './messages-data'

interface OngoingCallProps {
  person: Person
  kind: CallKind
  // They called, so nobody has to wait for an answer.
  isAnswered: boolean
  isSmall: boolean
  insets: ScreenInsets
  onSmallChange: (isSmall: boolean) => void
  onOpenPerson: () => void
  // A picture fills the screen, so the status bar needs light signs.
  onPictureChange: (isOnPicture: boolean) => void
  // How long you talked. Nothing when nobody answered.
  onEnd: (seconds: number | null) => void
}

const ANSWER_MILLISECONDS = 2600
const VOICE_MILLISECONDS = 640
// They speak, then you do, then nobody.
const THEIR_VOICE = [0.2, 0.7, 0.4, 0.9, 0.5, 0.1, 0, 0, 0, 0, 0, 0, 0, 0]
const YOUR_VOICE = [0, 0, 0, 0, 0, 0, 0.4, 0.7, 0.5, 0.8, 0.6, 0.5, 0.3, 0]

// One call. The voices and the pictures stand in for your calling package.
export function OngoingCall({
  person,
  kind,
  isAnswered,
  isSmall,
  insets,
  onSmallChange,
  onOpenPerson,
  onPictureChange,
  onEnd,
}: OngoingCallProps) {
  const [status, setStatus] = useState<CallStatus>('calling')
  const [startedAt, setStartedAt] = useState<number | undefined>()
  const [moment, setMoment] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [isOnSpeaker, setIsOnSpeaker] = useState(false)
  const [isFilming, setIsFilming] = useState(kind == 'video')
  const [isBackCamera, setIsBackCamera] = useState(false)
  const isConnected = status == 'connected'

  useEffect(
    function waitForAnswer() {
      let wait = ANSWER_MILLISECONDS

      if (isAnswered) {
        wait = 0
      }

      const answering = setTimeout(function answer() {
        setStatus('connected')
        setStartedAt(Date.now())
      }, wait)

      return function stopRinging() {
        clearTimeout(answering)
      }
    },
    [isAnswered],
  )

  useEffect(
    function speak() {
      if (isConnected == false) {
        return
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

  const voicePlace = moment % THEIR_VOICE.length
  let yourLevel = 0
  let theirLevel = 0
  let theirVideo: ReturnType<typeof showTheirCamera>

  if (isConnected) {
    yourLevel = YOUR_VOICE[voicePlace] ?? 0
    theirLevel = THEIR_VOICE[voicePlace] ?? 0
  }

  if (isConnected && kind == 'video') {
    theirVideo = showTheirCamera(person.id, theirLevel > 0)
  }

  let yourVideo = yourCamera

  if (isBackCamera) {
    yourVideo = yourTable
  }

  // Until they answer, you see yourself.
  const isOnPicture = theirVideo != null || (isConnected == false && isFilming)

  const tellPicture = useEffectEvent(onPictureChange)

  useEffect(
    function followPicture() {
      tellPicture(isOnPicture)
    },
    [isOnPicture],
  )

  function hangUp() {
    if (startedAt == null) {
      onEnd(null)
      return
    }

    onEnd((Date.now() - startedAt) / 1000)
  }

  return (
    <CallScreen
      flyingPictureId={person.id}
      insets={insets}
      muted={isMuted}
      person={{ name: person.name, person: person.face }}
      small={isSmall}
      speaker={isOnSpeaker}
      startedAt={startedAt}
      status={status}
      theirLevel={theirLevel}
      theirVideo={theirVideo}
      video={isFilming}
      yourLevel={yourLevel}
      yourVideo={yourVideo}
      onEnd={hangUp}
      onFlipCamera={function flip() {
        setIsBackCamera(isBackCamera == false)
      }}
      onMutedChange={setIsMuted}
      onOpenPerson={onOpenPerson}
      onSmallChange={onSmallChange}
      onSpeakerChange={setIsOnSpeaker}
      onVideoChange={setIsFilming}
    />
  )
}
