import type { VideoPlayer } from 'expo-video'

type FilmSettings = Partial<
  Pick<VideoPlayer, 'muted' | 'volume' | 'playbackRate' | 'currentTime'>
>

// The player of expo-video is changed by writing its properties.
export function changeFilm(film: VideoPlayer, settings: FilmSettings) {
  Object.assign(film, settings)
}
