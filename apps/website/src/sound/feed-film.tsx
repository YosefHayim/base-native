import { useEventListener } from 'expo'
import { useVideoPlayer, VideoView } from 'expo-video'
import { useEffect, useEffectEvent, useState } from 'react'
import { Image, StyleSheet, View } from 'react-native'

import { changeFilm } from './change-film'
import type { Film } from './films'
import { giveUpTurn, takeTurn } from './one-at-a-time'

export interface FilmSeek {
  share: number
  // Counts the moves, so the same place can be asked for twice.
  number: number
}

export interface FeedFilmProps {
  film: Film
  playing: boolean
  isMuted: boolean
  seek: FilmSeek | null
  onProgress: (share: number) => void
  // Another player started, or the film could not play.
  onStopped: () => void
}

// One film of the feed, over and over, with expo-video on a phone.
export function FeedFilm({
  film,
  playing,
  isMuted,
  seek,
  onProgress,
  onStopped,
}: FeedFilmProps) {
  const [hasStarted, setHasStarted] = useState(playing)

  if (playing && hasStarted == false) {
    setHasStarted(true)
  }

  // Without an address nothing loads before the first press.
  let address: string | null = null

  if (hasStarted) {
    address = film.address
  }

  const video = useVideoPlayer(address, function repeat(newVideo) {
    newVideo.loop = true
    newVideo.timeUpdateEventInterval = 0.1
  })

  const stopForAnother = useEffectEvent(onStopped)

  useEffect(
    function playOrPause() {
      if (playing == false) {
        video.pause()
        return
      }

      const turn = { stop: stopForAnother }

      takeTurn(turn)
      video.play()

      return function endTurn() {
        giveUpTurn(turn)
      }
    },
    [video, playing],
  )

  useEffect(
    function followSound() {
      changeFilm(video, { muted: isMuted })
    },
    [video, isMuted],
  )

  useEffect(
    function followSeek() {
      if (seek != null) {
        changeFilm(video, { currentTime: seek.share * film.seconds })
      }
    },
    [video, seek, film.seconds],
  )

  useEventListener(video, 'timeUpdate', function tellProgress(update) {
    onProgress(update.currentTime / film.seconds)
  })
  useEventListener(video, 'statusChange', function tellProblem({ status }) {
    if (status == 'error') {
      onStopped()
    }
  })

  return (
    <View style={StyleSheet.absoluteFill}>
      <Image
        source={{ uri: film.posterAddress }}
        style={StyleSheet.absoluteFill}
      />
      {hasStarted && (
        <VideoView
          contentFit="cover"
          nativeControls={false}
          player={video}
          style={StyleSheet.absoluteFill}
        />
      )}
    </View>
  )
}
