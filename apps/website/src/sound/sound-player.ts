import { type AudioStatus, createAudioPlayer } from 'expo-audio'

import { giveUpTurn, takeTurn } from './one-at-a-time'

// The browser did not allow sound, or the file could not be played.
export type SoundProblem = 'refused' | 'failed'

export interface SoundReport {
  position: number
  isPlaying: boolean
  isLoading: boolean
  problem: SoundProblem | null
}

export interface SoundPlayerOptions {
  address: string
  position: number
  onReport: (report: Partial<SoundReport>) => void
  onEnded: () => void
}

export interface SoundPlayer {
  play: () => void
  pause: () => void
  seek: (position: number) => void
  setSpeed: (speed: number) => void
  setVolume: (volume: number) => void
  load: (address: string) => void
  close: () => void
}

// Plays with expo-audio on a phone. The website has a file of its own.
export function openSoundPlayer({
  address,
  position,
  onReport,
  onEnded,
}: SoundPlayerOptions): SoundPlayer {
  const sound = createAudioPlayer(address, { updateInterval: 250 })
  let isWanted = false
  let startPosition: number | null = position

  const turn = {
    stop: function stopForAnother() {
      isWanted = false
      sound.pause()
    },
  }

  function followStatus(status: AudioStatus) {
    if (status.error != null) {
      isWanted = false
      onReport({ isPlaying: false, isLoading: false, problem: 'failed' })
      return
    }

    // A phone can only move to a place in a file that is there.
    if (status.isLoaded && startPosition != null) {
      void sound.seekTo(startPosition)
      startPosition = null
      return
    }

    if (status.didJustFinish) {
      isWanted = false
      giveUpTurn(turn)
      onReport({ isPlaying: false, isLoading: false })
      onEnded()
      return
    }

    if (status.isLoaded) {
      onReport({ position: status.currentTime })
    }

    onReport({
      isPlaying: isWanted,
      isLoading: status.isLoaded == false || status.isBuffering,
    })
  }

  const statusReports = sound.addListener('playbackStatusUpdate', followStatus)

  return {
    play() {
      isWanted = true
      takeTurn(turn)
      onReport({
        isPlaying: true,
        isLoading: sound.isLoaded == false,
        problem: null,
      })
      sound.play()
    },
    pause() {
      isWanted = false
      sound.pause()
      giveUpTurn(turn)
      onReport({ isPlaying: false })
    },
    seek(wantedPosition) {
      if (sound.isLoaded) {
        void sound.seekTo(wantedPosition)
        return
      }

      startPosition = wantedPosition
    },
    setSpeed(speed) {
      sound.setPlaybackRate(speed)
    },
    setVolume(volume) {
      sound.volume = volume
    },
    load(nextAddress) {
      startPosition = null
      sound.replace(nextAddress)
    },
    close() {
      statusReports.remove()
      giveUpTurn(turn)
      sound.remove()
    },
  }
}
