import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { silenceSounds } from '@/sound/one-at-a-time'

import { type AccessStatus, readAccessProblem } from './access-rules'
import type { FileFacts } from './file-rules'
import { readLiveLevel } from './sound-rules'
import { stopStream } from './stop-stream'
import type { HeardSound } from './use-voice-recorder'

const LISTEN_MILLISECONDS = 100
const SAMPLES_AT_ONCE = 2048
const SILENCE: HeardSound = { levels: [], seconds: 0 }

// Records as soon as it is on the screen, so show it only after a press. The
// microphone goes off when it stops, and when it leaves the screen.
export function useVoiceRecorder(
  onRecorded: (sound: FileFacts, heard: HeardSound) => void,
) {
  const [status, setStatus] = useState<AccessStatus>('asking')
  const [heard, setHeard] = useState(SILENCE)
  const [isOver, setIsOver] = useState(false)
  const [tryCount, setTryCount] = useState(0)
  const recorder = useRef<MediaRecorder | null>(null)

  const tellRecorded = useEffectEvent(function tellRecorded(sound: File) {
    onRecorded(sound, heard)
  })

  // biome-ignore lint/correctness/useExhaustiveDependencies: another try starts the microphone again.
  useEffect(
    function recordUntilStopped() {
      let stream: MediaStream | null = null
      let isGone = false
      let stopListening = function nothingToStop() {}

      function letGo() {
        stopListening()
        stopStream(stream)
      }

      async function start() {
        setStatus('asking')
        silenceSounds()

        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true })

          // Somebody left while the browser was asking.
          if (isGone) {
            letGo()
            return
          }

          recorder.current = record(stream, function keepSound(sound) {
            letGo()

            if (isGone == false) {
              setIsOver(true)
              tellRecorded(sound)
            }
          })
          stopListening = listenTo(stream, setHeard)
        } catch (error) {
          letGo()

          if (isGone == false) {
            setStatus(readAccessProblem(error))
          }

          return
        }

        setStatus('ready')
      }

      start()

      return function turnOff() {
        isGone = true
        letGo()
      }
    },
    [tryCount],
  )

  return {
    status,
    ...heard,
    isOver,

    stop() {
      if (recorder.current?.state == 'recording') {
        recorder.current.stop()
      }
    },

    tryAgain() {
      setTryCount(tryCount + 1)
    },
  }
}

// It also ends when the microphone is pulled out, and what was said is kept.
function record(stream: MediaStream, onEnd: (sound: File) => void) {
  const parts: Blob[] = []
  const recorder = new MediaRecorder(stream)

  recorder.addEventListener('dataavailable', function keepPart(event) {
    parts.push(event.data)
  })
  recorder.addEventListener('stop', function putTogether() {
    const type = recorder.mimeType
    const name = `voice-note.${pickEnding(type)}`

    onEnd(new File(parts, name, { type }))
  })
  recorder.start()

  return recorder
}

function pickEnding(type: string) {
  if (type.startsWith('audio/mp4')) {
    return 'm4a'
  }

  if (type.startsWith('audio/ogg')) {
    return 'ogg'
  }

  return 'webm'
}

function listenTo(stream: MediaStream, onHeard: (heard: HeardSound) => void) {
  const ear = new AudioContext()
  const analyser = ear.createAnalyser()
  const samples = new Float32Array(SAMPLES_AT_ONCE)
  const startedAt = performance.now()
  let levels: number[] = []

  analyser.fftSize = SAMPLES_AT_ONCE
  ear.createMediaStreamSource(stream).connect(analyser)

  const listening = setInterval(function hearMore() {
    analyser.getFloatTimeDomainData(samples)
    levels = [...levels, readLiveLevel(samples)]
    onHeard({ levels, seconds: (performance.now() - startedAt) / 1000 })
  }, LISTEN_MILLISECONDS)

  return function stopListening() {
    clearInterval(listening)

    if (ear.state != 'closed') {
      ear.close()
    }
  }
}
