import { useEffect, useEffectEvent } from 'react'

import type { Track } from './tracks'
import { useSound } from './use-sound'

interface SoundPart {
  track: Track
  // The part that is played, in seconds of the track.
  start: number
  end: number
}

// Plays only a part of a track, such as a voice note that was cut shorter.
// After its end the part is ready to be played again.
export function useSoundPart({ track, start, end }: SoundPart) {
  const sound = useSound({ track, startPosition: start, onEnded: goToStart })
  const { isPlaying, position } = sound

  function goToStart() {
    sound.setPosition(start)
  }

  const stopAtTheEnd = useEffectEvent(function stopAtTheEnd() {
    sound.setIsPlaying(false)
    goToStart()
  })

  useEffect(
    function watchTheEnd() {
      if (isPlaying && position >= end) {
        stopAtTheEnd()
      }
    },
    [isPlaying, position, end],
  )

  function setIsPlaying(isWanted: boolean) {
    const isOutsideThePart = position < start || position >= end

    if (isWanted && isOutsideThePart) {
      goToStart()
    }

    sound.setIsPlaying(isWanted)
  }

  return { ...sound, setIsPlaying }
}
