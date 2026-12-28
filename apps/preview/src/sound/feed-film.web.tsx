import { useEffect, useEffectEvent, useRef } from 'react'

import type { FeedFilmProps } from './feed-film'

const REPORT_MILLISECONDS = 100

const filmLook = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block',
} as const

// One film of the feed, over and over, with the video element of the browser.
// Before the first press only its still picture loads.
export function FeedFilm({
  film,
  playing,
  isMuted,
  seek,
  onProgress,
  onStopped,
}: FeedFilmProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  const tellProgress = useEffectEvent(function tellProgress() {
    const video = videoRef.current

    if (video != null) {
      onProgress(video.currentTime / film.seconds)
    }
  })

  const tellRefusal = useEffectEvent(function tellRefusal(error: unknown) {
    // Paused again before the film was there. Nobody has to know.
    if (error instanceof DOMException && error.name == 'AbortError') {
      return
    }

    onStopped()
  })

  useEffect(
    function playOrPause() {
      const video = videoRef.current

      if (video == null) {
        return
      }

      if (playing == false) {
        video.pause()
        return
      }

      const reports = setInterval(tellProgress, REPORT_MILLISECONDS)

      video.play().catch(tellRefusal)

      return function stopReporting() {
        clearInterval(reports)
      }
    },
    [playing],
  )

  useEffect(
    function followSeek() {
      const video = videoRef.current

      if (video != null && seek != null) {
        video.currentTime = seek.share * film.seconds
      }
    },
    [seek, film.seconds],
  )

  // The feed paused it itself, or another player took its turn.
  function handlePause() {
    if (playing) {
      onStopped()
    }
  }

  return (
    <video
      loop
      muted={isMuted}
      onPause={handlePause}
      playsInline
      poster={film.posterAddress}
      preload="none"
      ref={videoRef}
      src={film.address}
      style={filmLook}
    />
  )
}
