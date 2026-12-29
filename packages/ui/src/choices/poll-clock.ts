import { useEffect, useEffectEvent, useState } from 'react'

interface PollClock {
  secondsLeft: number | undefined
  onFinish: (() => void) | undefined
}

// Counts from the moment the app handed the seconds over, with a true clock, so
// a phone that slept shows the right time.
export function usePollClock({ secondsLeft, onFinish }: PollClock) {
  const [startSeconds, setStartSeconds] = useState(secondsLeft)
  const [passedSeconds, setPassedSeconds] = useState(0)

  if (startSeconds != secondsLeft) {
    setStartSeconds(secondsLeft)
    setPassedSeconds(0)
  }

  const tellApp = useEffectEvent(function tellApp() {
    onFinish?.()
  })

  useEffect(
    function countDown() {
      if (secondsLeft == null || secondsLeft <= 0) {
        return
      }

      const startedAt = Date.now()
      const totalSeconds = secondsLeft

      const ticking = setInterval(function tick() {
        const nowPassed = Math.floor((Date.now() - startedAt) / 1000)

        setPassedSeconds(nowPassed)

        if (nowPassed >= totalSeconds) {
          clearInterval(ticking)
          tellApp()
        }
      }, 1000)

      return function stopTicking() {
        clearInterval(ticking)
      }
    },
    [secondsLeft],
  )

  if (secondsLeft == null) {
    return null
  }

  return Math.max(secondsLeft - passedSeconds, 0)
}
