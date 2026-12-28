import { useEffect, useRef, useState } from 'react'

import {
  openSoundPlayer,
  type SoundPlayer,
  type SoundReport,
} from './sound-player'
import type { Track } from './tracks'

interface SoundOptions {
  track: Track
  startPosition?: number
  onEnded?: () => void
}

// Really plays a track. Nothing loads before the first press on play, and
// leaving the page stops it.
export function useSound({
  track: firstTrack,
  startPosition = 0,
  onEnded,
}: SoundOptions) {
  const [track, setTrack] = useState(firstTrack)
  const [speed, setSpeed] = useState(1)
  const [volume, setVolume] = useState(1)
  const [report, setReport] = useState<SoundReport>({
    position: startPosition,
    isPlaying: false,
    isLoading: false,
    problem: null,
  })
  const player = useRef<SoundPlayer | null>(null)
  // Where the first press on play begins.
  const firstPosition = useRef(startPosition)
  const latest = useRef({ onEnded, seconds: track.seconds })

  function addReport(news: Partial<SoundReport>) {
    setReport(function mergeNews(before) {
      return { ...before, ...news }
    })
  }

  function handleEnded() {
    addReport({ isPlaying: false, position: latest.current.seconds })
    latest.current.onEnded?.()
  }

  function readPlayer(wantedTrack: Track) {
    if (player.current == null) {
      player.current = openSoundPlayer({
        address: wantedTrack.address,
        position: firstPosition.current,
        onReport: addReport,
        onEnded: handleEnded,
      })
      player.current.setSpeed(speed)
      player.current.setVolume(volume)
    }

    return player.current
  }

  function setIsPlaying(isWanted: boolean) {
    if (isWanted) {
      readPlayer(track).play()
      return
    }

    player.current?.pause()
  }

  function setPosition(position: number) {
    firstPosition.current = position
    addReport({ position })
    player.current?.seek(position)
  }

  function changeSpeed(nextSpeed: number) {
    setSpeed(nextSpeed)
    player.current?.setSpeed(nextSpeed)
  }

  function changeVolume(nextVolume: number) {
    setVolume(nextVolume)
    player.current?.setVolume(nextVolume)
  }

  // The same player goes on, because a browser trusts the one that was pressed.
  function playTrack(nextTrack: Track) {
    setTrack(nextTrack)
    addReport({ position: 0 })
    firstPosition.current = 0
    latest.current.seconds = nextTrack.seconds

    const sound = readPlayer(nextTrack)

    if (nextTrack == track) {
      sound.seek(0)
    } else {
      sound.load(nextTrack.address)
    }

    sound.play()
  }

  useEffect(function rememberLatest() {
    latest.current = { onEnded, seconds: track.seconds }
  })

  useEffect(function stopOnLeaving() {
    return function closePlayer() {
      player.current?.close()
      player.current = null
    }
  }, [])

  return {
    ...report,
    track,
    speed,
    volume,
    // For a sound that is only known later, such as one that is being recorded.
    // Before the first press on play, so nothing is loaded yet.
    setTrack,
    setIsPlaying,
    setPosition,
    setSpeed: changeSpeed,
    setVolume: changeVolume,
    playTrack,
  }
}

export type Sound = ReturnType<typeof useSound>
