import { useEffect, useRef, useState } from 'react'

import { type AccessStatus, readAccessProblem } from './access-rules'
import { photographVideo } from './local-files.web'
import { stopStream } from './stop-stream'
import { useIsAway } from './use-is-away'
import { useListeningTurn } from './use-listening-turn'
import type { CameraSide } from './use-live-camera'

// The camera of this computer or phone. It is on only while somebody can see its
// screen.
export function useLiveCamera(side: CameraSide) {
  const isAway = useIsAway()
  const video = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<AccessStatus>('asking')
  const [tryCount, setTryCount] = useState(0)
  // A sound or a recording started somewhere else.
  const [isTurnOver, setIsTurnOver] = useState(false)
  const isFilming = status == 'asking' || status == 'ready'

  useListeningTurn(
    isFilming && isTurnOver == false,
    function giveTheTurnAway() {
      // Behind another screen it only rests, and comes back by itself.
      if (isAway == false) {
        setIsTurnOver(true)
      }
    },
  )

  // biome-ignore lint/correctness/useExhaustiveDependencies: another try starts the camera again.
  useEffect(
    function startCamera() {
      if (isAway || isTurnOver) {
        return
      }

      let stream: MediaStream | null = null
      let isGone = false

      async function start() {
        setStatus('asking')

        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: side },
          })
        } catch (error) {
          if (isGone == false) {
            setStatus(readAccessProblem(error))
          }

          return
        }

        // Somebody left while the browser was asking.
        if (isGone) {
          stopStream(stream)
          return
        }

        if (video.current != null) {
          video.current.srcObject = stream
        }

        setStatus('ready')
      }

      start()

      return function stopCamera() {
        isGone = true
        stopStream(stream)
      }
    },
    [side, tryCount, isAway, isTurnOver],
  )

  let shownStatus = status

  if (isTurnOver) {
    shownStatus = 'busy'
  }

  let look = looks.picture

  // People know their own face from a mirror.
  if (side == 'user') {
    look = looks.mirrored
  }

  return {
    status: shownStatus,

    picture: (
      <video
        autoPlay={true}
        muted={true}
        playsInline={true}
        ref={video}
        style={look}
      />
    ),

    tryAgain() {
      setIsTurnOver(false)
      setTryCount(tryCount + 1)
    },

    async takePhoto() {
      if (video.current == null || video.current.videoWidth == 0) {
        return null
      }

      const photo = await photographVideo(video.current)

      if (photo == null) {
        return null
      }

      return new File([photo], 'photo.jpg', { type: photo.type })
    },
  }
}

const picture = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
} as const

const looks = {
  picture: { ...picture, transform: 'none' },
  mirrored: { ...picture, transform: 'scaleX(-1)' },
}
