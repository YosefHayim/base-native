import { useEffect, useRef, useState } from 'react'

interface PlayingClock {
  // What the app's sound reported last. Without it the clock runs by itself.
  position: number | undefined
  defaultPosition?: number
  playing: boolean
  seconds: number
  speed?: number
  updatesPerSecond: number
  onEnd?: () => void
}

interface PlayingReport {
  shown: number
  reported: number
  playing: boolean
}

interface PlayingStep {
  shown: number
  passedMilliseconds: number
  speed: number
  limit: number
}

interface PlayingLimit {
  reported: number | undefined
  seconds: number
  speed: number
}

// A phone reports the place of a sound only once or twice a second. In between
// the place moves on by itself, so nothing on the screen goes in jumps.
export function usePlayingPosition({
  position,
  defaultPosition = 0,
  playing,
  seconds,
  speed = 1,
  updatesPerSecond,
  onEnd,
}: PlayingClock) {
  const [shown, setShown] = useState(position ?? defaultPosition)
  const [lastReported, setLastReported] = useState(position)
  const latest = useRef({ position, seconds, onEnd })

  if (position != null && position != lastReported) {
    setLastReported(position)
    setShown(followReport({ shown, reported: position, playing }))
  }

  useEffect(function rememberLatest() {
    latest.current = { position, seconds, onEnd }
  })

  useEffect(
    function moveWhilePlaying() {
      if (playing == false) {
        return
      }

      let lastStepAt = Date.now()
      let frame = requestAnimationFrame(moveOn)

      function moveOn() {
        const now = Date.now()
        const passedMilliseconds = now - lastStepAt

        frame = requestAnimationFrame(moveOn)

        if (passedMilliseconds < 1000 / updatesPerSecond) {
          return
        }

        lastStepAt = now

        const limit = readLimit({
          reported: latest.current.position,
          seconds: latest.current.seconds,
          speed,
        })

        setShown(function addPassedTime(before) {
          return movePosition({
            shown: before,
            passedMilliseconds,
            speed,
            limit,
          })
        })
      }

      return function stopMoving() {
        cancelAnimationFrame(frame)
      }
    },
    [playing, speed, updatesPerSecond],
  )

  const runsAlone = position == null
  const hasEnded = runsAlone && playing && seconds > 0 && shown >= seconds

  useEffect(
    function tellTheEnd() {
      if (hasEnded && latest.current.onEnd != null) {
        latest.current.onEnd()
      }
    },
    [hasEnded],
  )

  return { shown, moveTo: setShown }
}

// A small difference is made up softly. A big one is a jump to another place.
export function followReport({
  shown,
  reported,
  playing,
}: PlayingReport): number {
  const difference = reported - shown

  if (playing == false || Math.abs(difference) > JUMP_SECONDS) {
    return reported
  }

  return shown + difference * CATCH_UP_SHARE
}

export function movePosition({
  shown,
  passedMilliseconds,
  speed,
  limit,
}: PlayingStep): number {
  const next = shown + (passedMilliseconds / 1000) * speed

  // Where the sound has already got further, nothing turns back.
  return Math.max(Math.min(next, limit), shown)
}

// When the sound stands still to load, the screen waits for it.
export function readLimit({ reported, seconds, speed }: PlayingLimit): number {
  if (reported == null) {
    return seconds
  }

  return Math.min(reported + LONGEST_WAIT_SECONDS * speed, seconds)
}

const JUMP_SECONDS = 0.6
const CATCH_UP_SHARE = 0.25
const LONGEST_WAIT_SECONDS = 2
