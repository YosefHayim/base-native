import { VideoPlayer } from 'touchmade/video-player'

import type { FilmPlayerProps } from './film-player'

// The kit plays with the video element of the browser by itself. Only the
// picture loads before the first press.
export function FilmPlayer({ film, ...look }: FilmPlayerProps) {
  return (
    <VideoPlayer
      {...look}
      entrance="none"
      preload="none"
      seconds={film.seconds}
      thumbnailUrl={film.posterAddress}
      videoUrl={film.address}
    />
  )
}
