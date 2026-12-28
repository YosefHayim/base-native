import { useEffect, useRef, useState } from 'react'

import type { PlayedPart } from './use-sound-player'

const STEP_MILLISECONDS = 50

// Two sounds at once are noise, so the next one stops the one before.
const playing: { audio: HTMLAudioElement | null } = { audio: null }

export function silenceSounds() {
  playing.audio?.pause()

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

// Plays one part of a sound of this browser.
export function useSoundPlayer({ address, start, end }: PlayedPart) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [position, setPosition] = useState(start)
  const player = useRef<HTMLAudioElement | null>(null)

  useEffect(
    function preparePlayer() {
      const audio = new Audio(address)

      audio.addEventListener('playing', function showPlaying() {
        setIsPlaying(true)
      })
      audio.addEventListener('pause', function showPaused() {
        setIsPlaying(false)
      })
      audio.addEventListener('ended', function showEnded() {
        setIsPlaying(false)
      })
      player.current = audio

      return function letGo() {
        audio.pause()
        audio.removeAttribute('src')
        player.current = null
      }
    },
    [address],
  )

  useEffect(
    function followSound() {
      if (isPlaying == false) {
        return
      }

      const following = setInterval(function readPlace() {
        const audio = player.current

        if (audio == null) {
          return
        }

        if (audio.currentTime < end) {
          setPosition(audio.currentTime)
          return
        }

        audio.pause()
        setPosition(start)
      }, STEP_MILLISECONDS)

      return function stopFollowing() {
        clearInterval(following)
      }
    },
    [isPlaying, start, end],
  )

  return {
    isPlaying,
    position,

    async play() {
      const audio = player.current

      if (audio == null) {
        return
      }

      const isInPart = position >= start && position < end

      silenceSounds()
      playing.audio = audio
      audio.currentTime = start

      if (isInPart) {
        audio.currentTime = position
      }

      try {
        await audio.play()
      } catch {
        // Paused again before it started, or a sound that this browser can't play.
        setIsPlaying(false)
      }
    },

    pause() {
      player.current?.pause()
    },

    moveTo(seconds: number) {
      setPosition(seconds)

      if (player.current != null) {
        player.current.currentTime = seconds
      }
    },
  }
}
