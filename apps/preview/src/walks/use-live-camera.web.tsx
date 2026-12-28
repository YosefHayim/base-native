import { useEffect, useRef, useState } from 'react'

import { type AccessStatus, readAccessProblem } from './access-rules'
import { photographVideo } from './local-files.web'
import { stopStream } from './stop-stream'
import { useIsAway } from './use-is-away'
import type { CameraSide } from './use-live-camera'

// The camera of this computer or phone. It is on only while somebody can see its
// screen.
export function useLiveCamera(side: CameraSide) {
  const isAway = useIsAway()
  const video = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<AccessStatus>('asking')
  const [tryCount, setTryCount] = useState(0)

  // biome-ignore lint/correctness/useExhaustiveDependencies: another try starts the camera again.
  useEffect(
    function startCamera() {
      if (isAway) {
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
    [side, tryCount, isAway],
  )

  let look = looks.picture

  // People know their own face from a mirror.
  if (side == 'user') {
    look = looks.mirrored
  }

  return {
    status,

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
