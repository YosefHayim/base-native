import { useEventListener } from 'expo'
import { useVideoPlayer, VideoView } from 'expo-video'
import {
  type ComponentRef,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import { StyleSheet } from 'react-native'
import { VideoPlayer, type VideoSurfaceProps } from 'touchmade/video-player'

import { changeFilm } from './change-film'
import type { Film } from './films'
import { giveUpTurn, takeTurn } from './one-at-a-time'

export interface FilmPlayerProps {
  film: Film
  size?: 'sm' | 'md' | 'lg'
  showThumbnailOverlay?: boolean
}

// On a phone the kit draws the controls, and expo-video shows the film.
export function FilmPlayer({ film, ...look }: FilmPlayerProps) {
  return (
    <VideoPlayer
      {...look}
      entrance="none"
      renderVideo={showExpoVideo}
      seconds={film.seconds}
      thumbnailUrl={film.posterAddress}
      videoUrl={film.address}
    />
  )
}

function showExpoVideo(surface: VideoSurfaceProps) {
  return <ExpoVideo {...surface} />
}

function ExpoVideo({
  videoUrl,
  isPlaying,
  isMuted,
  volume,
  playbackRate,
  seekSeconds,
  seekToken,
  fullscreenAsk,
  onEnded,
  onLoadingChange,
  onPaused,
  onPlayFailed,
  onTime,
}: VideoSurfaceProps) {
  const view = useRef<ComponentRef<typeof VideoView>>(null)
  const [hasStarted, setHasStarted] = useState(isPlaying)

  if (isPlaying && hasStarted == false) {
    setHasStarted(true)
  }

  // Without an address nothing loads before the first press.
  let address: string | null = null

  if (hasStarted) {
    address = videoUrl
  }

  const film = useVideoPlayer(address, function reportOften(newFilm) {
    newFilm.timeUpdateEventInterval = 0.25
  })

  const stopForAnother = useEffectEvent(onPaused)

  useEffect(
    function playOrPause() {
      if (isPlaying == false) {
        film.pause()
        return
      }

      const turn = { stop: stopForAnother }

      takeTurn(turn)
      film.play()

      return function endTurn() {
        giveUpTurn(turn)
      }
    },
    [film, isPlaying],
  )

  useEffect(
    function followSound() {
      changeFilm(film, { muted: isMuted, volume })
    },
    [film, isMuted, volume],
  )

  useEffect(
    function followSpeed() {
      changeFilm(film, { playbackRate })
    },
    [film, playbackRate],
  )

  useEffect(
    function followSeek() {
      if (seekToken > 0) {
        changeFilm(film, { currentTime: seekSeconds })
      }
    },
    [film, seekSeconds, seekToken],
  )

  useEffect(
    function openFullscreen() {
      if (fullscreenAsk > 0) {
        void view.current?.enterFullscreen()
      }
    },
    [fullscreenAsk],
  )

  useEventListener(film, 'timeUpdate', function tellTime({ currentTime }) {
    onTime({ currentSeconds: currentTime, durationSeconds: film.duration })
  })
  useEventListener(film, 'playToEnd', onEnded)
  useEventListener(film, 'statusChange', function tellStatus({ status }) {
    onLoadingChange(status == 'loading')

    if (status == 'error') {
      onPlayFailed()
    }
  })

  return (
    <VideoView
      contentFit="cover"
      nativeControls={false}
      player={film}
      ref={view}
      style={StyleSheet.absoluteFill}
    />
  )
}
