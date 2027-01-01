import { useEffect, useEffectEvent, useRef, useState } from 'react'

export type CameraSide = 'user' | 'environment'

// The visitor's own camera, shown in their browser only: nothing is recorded or
// sent, and the microphone is never asked for.
export function useOwnCamera() {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [isMissing, setIsMissing] = useState(false)
  const openStream = useRef<MediaStream | null>(null)
  // Grows with every stop, so a late answer of the browser is turned off too.
  const askNumber = useRef(0)

  function closeCamera() {
    askNumber.current += 1
    stopTracks(openStream.current)
    openStream.current = null
  }

  function stopCamera() {
    closeCamera()
    setStream(null)
  }

  async function startCamera(side: CameraSide) {
    stopCamera()
    setIsMissing(false)

    const thisAsk = askNumber.current

    try {
      const answeredStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: side },
        audio: false,
      })

      if (thisAsk != askNumber.current) {
        stopTracks(answeredStream)

        return
      }

      openStream.current = answeredStream
      setStream(answeredStream)
    } catch {
      // Refused, not there or in use: the drawn person simply stays.
      setIsMissing(true)
    }
  }

  const stopForLeaving = useEffectEvent(stopCamera)

  useEffect(function stopWhenLeaving() {
    function stopWhenHidden() {
      if (document.hidden) {
        stopForLeaving()
      }
    }

    function stopWhenPageGoes() {
      stopForLeaving()
    }

    document.addEventListener('visibilitychange', stopWhenHidden)
    window.addEventListener('pagehide', stopWhenPageGoes)

    return function stopWatching() {
      document.removeEventListener('visibilitychange', stopWhenHidden)
      window.removeEventListener('pagehide', stopWhenPageGoes)
      askNumber.current += 1
      stopTracks(openStream.current)
    }
  }, [])

  return { stream, isMissing, startCamera, stopCamera }
}

function stopTracks(stream: MediaStream | null) {
  if (stream == null) {
    return
  }

  for (const track of stream.getTracks()) {
    track.stop()
  }
}
