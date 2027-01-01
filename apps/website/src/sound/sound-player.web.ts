import { giveUpTurn, takeTurn } from './one-at-a-time'
import type { SoundPlayer, SoundPlayerOptions } from './sound-player'

const REPORT_MILLISECONDS = 100

// Plays with the audio element of the browser. The file loads on the first
// press, because only then this player is opened.
export function openSoundPlayer({
  address,
  position,
  onReport,
  onEnded,
}: SoundPlayerOptions): SoundPlayer {
  const sound = new Audio(address)
  let reports: ReturnType<typeof setInterval> | undefined

  sound.currentTime = position

  const turn = {
    stop: function stopForAnother() {
      sound.pause()
    },
  }

  function report() {
    onReport({
      position: sound.currentTime,
      isPlaying: sound.paused == false,
      isLoading: sound.readyState < HTMLMediaElement.HAVE_FUTURE_DATA,
    })
  }

  function handlePause() {
    clearInterval(reports)
    report()
  }

  function handleEnded() {
    giveUpTurn(turn)
    onEnded()
  }

  function handleFailure() {
    clearInterval(reports)
    onReport({ isPlaying: false, isLoading: false, problem: 'failed' })
  }

  sound.addEventListener('playing', report)
  sound.addEventListener('waiting', report)
  sound.addEventListener('seeked', report)
  sound.addEventListener('pause', handlePause)
  sound.addEventListener('ended', handleEnded)
  sound.addEventListener('error', handleFailure)

  async function start() {
    try {
      await sound.play()
    } catch (error) {
      // Paused again before the file was there. Nobody has to know.
      if (error instanceof DOMException && error.name == 'AbortError') {
        return
      }

      // The browser wants a press on this page first.
      if (error instanceof DOMException && error.name == 'NotAllowedError') {
        onReport({ isPlaying: false, isLoading: false, problem: 'refused' })
        return
      }

      handleFailure()
    }
  }

  return {
    play() {
      takeTurn(turn)
      onReport({ problem: null })

      // After a failure the browser only tries again when it is told to.
      if (sound.error != null) {
        sound.load()
      }

      clearInterval(reports)
      reports = setInterval(report, REPORT_MILLISECONDS)
      void start()
      report()
    },
    pause() {
      sound.pause()
      giveUpTurn(turn)
    },
    seek(wantedPosition) {
      sound.currentTime = wantedPosition
    },
    setSpeed(speed) {
      // Loading another file sets the speed back to the default one.
      sound.defaultPlaybackRate = speed
      sound.playbackRate = speed
    },
    setVolume(volume) {
      sound.volume = volume
      // An iPhone keeps its own volume, and still can be muted.
      sound.muted = volume == 0
    },
    load(nextAddress) {
      sound.src = nextAddress
    },
    close() {
      clearInterval(reports)
      giveUpTurn(turn)
      sound.removeEventListener('pause', handlePause)
      sound.removeEventListener('error', handleFailure)
      sound.pause()
      // Without an address the browser stops loading.
      sound.removeAttribute('src')
      sound.load()
    },
  }
}
