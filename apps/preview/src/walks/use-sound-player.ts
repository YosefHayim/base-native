import { useEffect, useState } from 'react'

export interface PlayedPart {
  address: string
  // In seconds of the whole sound.
  start: number
  end: number
}

interface SoundPlayer {
  isPlaying: boolean
  // In seconds of the whole sound.
  position: number
  play: () => void
  pause: () => void
  moveTo: (seconds: number) => void
}

const STEP_MILLISECONDS = 50

// On a phone this is where your own sound package goes. Until then only the
// wave moves.
export function useSoundPlayer({ start, end }: PlayedPart): SoundPlayer {
  const [isPlaying, setIsPlaying] = useState(false)
  const [position, setPosition] = useState(start)

  useEffect(
    function moveWhilePlaying() {
      if (isPlaying == false) {
        return
      }

      const playing = setTimeout(function playOn() {
        const next = position + STEP_MILLISECONDS / 1000

        if (next >= end) {
          setIsPlaying(false)
          setPosition(start)
          return
        }

        setPosition(next)
      }, STEP_MILLISECONDS)

      return function stopMoving() {
        clearTimeout(playing)
      }
    },
    [isPlaying, position, start, end],
  )

  return {
    isPlaying,
    position,
    play() {
      setIsPlaying(true)
    },
    pause() {
      setIsPlaying(false)
    },
    moveTo: setPosition,
  }
}

export function silenceSounds() {}
