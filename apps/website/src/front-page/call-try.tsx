import { usePathname } from 'expo-router'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { CallScreen, type CallStatus } from 'touchmade/call-screen'

import copy from '@/components/screens/incoming-call-screen/words.json'
import {
  NoaInHerStudio,
  YouAtHome,
} from '@/docs/example-apps/call-pictures-example'

import { CallRules } from './call-rules'
import { type CameraSide, useOwnCamera } from './use-own-camera'
import words from './words.json'

const { call } = words

// The room the clock and the home bar of the drawn phone take.
const PHONE_INSETS = { top: 44, bottom: 30 }

interface CallTryProps {
  onClose: () => void
}

export function CallTry({ onClose }: CallTryProps) {
  const [status, setStatus] = useState<CallStatus>('connected')
  const [startedAt, setStartedAt] = useState(Date.now)
  const [isSwapped, setIsSwapped] = useState(false)
  const [side, setSide] = useState<CameraSide>('user')
  const place = useRef<HTMLDivElement>(null)
  const { stream, isMissing, startCamera, stopCamera } = useOwnCamera()
  const isTalking = useTalking()
  const pathname = usePathname()

  const stopForLeaving = useEffectEvent(stopCamera)

  // Another page may keep this one in memory, so leaving it stops the camera.
  useEffect(
    function stopOnAnotherPage() {
      if (pathname != '/next') {
        stopForLeaving()
      }
    },
    [pathname],
  )

  useEffect(function stopWhenScrolledAway() {
    if (place.current == null) {
      return
    }

    const observer = new IntersectionObserver(function noticeLeaving(entries) {
      if (entries.at(-1)?.isIntersecting == false) {
        stopForLeaving()
      }
    })

    observer.observe(place.current)

    return function stopFollowing() {
      observer.disconnect()
    }
  }, [])

  function handleEnd() {
    stopCamera()
    setStatus('ended')
  }

  function handleCallAgain() {
    setStartedAt(Date.now())
    setStatus('connected')
  }

  // A phone has a camera on each side. Elsewhere the two pictures trade places.
  function handleFlip() {
    const hasTwoSides = window.matchMedia('(pointer: coarse)').matches

    if (stream == null || hasTwoSides == false) {
      setIsSwapped(isSwapped == false)

      return
    }

    let otherSide: CameraSide = 'environment'

    if (side == 'environment') {
      otherSide = 'user'
    }

    setSide(otherSide)
    startCamera(otherSide)
  }

  let you = <YouAtHome />

  if (stream != null) {
    you = <OwnPicture isMirrored={side == 'user'} stream={stream} />
  }

  const noa = (
    <div className="front-noa">
      <NoaInHerStudio isTalking={isTalking} />
    </div>
  )
  let theirVideo = noa
  let yourVideo = you

  if (isSwapped) {
    theirVideo = you
    yourVideo = noa
  }

  return (
    <div id="front-call" ref={place}>
      <CallRules />

      <CallScreen
        insets={PHONE_INSETS}
        onCallAgain={handleCallAgain}
        onClose={onClose}
        onEnd={handleEnd}
        onFlipCamera={handleFlip}
        person={{ name: copy.person }}
        startedAt={startedAt}
        status={status}
        theirVideo={theirVideo}
        yourVideo={yourVideo}
      />

      {status == 'connected' && isTalking && (
        <p aria-hidden="true" id="front-voice">
          <i />
          <i />
          <i />
          {call.speaking}
        </p>
      )}

      {status == 'connected' && stream == null && (
        <div id="front-camera">
          <button
            onClick={function askForCamera() {
              startCamera(side)
            }}
            type="button"
          >
            {call.useCamera}
          </button>
          {isMissing == false && <p>{call.staysHere}</p>}
          {isMissing && <p role="status">{call.noCamera}</p>}
        </div>
      )}
    </div>
  )
}

interface OwnPictureProps {
  stream: MediaStream
  isMirrored: boolean
}

function OwnPicture({ stream, isMirrored }: OwnPictureProps) {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(
    function showStream() {
      if (video.current != null) {
        video.current.srcObject = stream
      }
    },
    [stream],
  )

  return (
    <video
      aria-label={call.yourCamera}
      autoPlay
      className="front-own"
      data-mirrored={isMirrored}
      muted
      playsInline
      ref={video}
    />
  )
}

const TALKING_MILLISECONDS = 2600
const LISTENING_MILLISECONDS = 1900

// The drawn person speaks now and then, as somebody in a call does.
function useTalking() {
  const [isTalking, setIsTalking] = useState(false)

  useEffect(
    function takeTurns() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return
      }

      let pause = LISTENING_MILLISECONDS

      if (isTalking) {
        pause = TALKING_MILLISECONDS
      }

      const nextTurn = setTimeout(function changeTurn() {
        setIsTalking(isTalking == false)
      }, pause)

      return function forgetTurn() {
        clearTimeout(nextTurn)
      }
    },
    [isTalking],
  )

  return isTalking
}
