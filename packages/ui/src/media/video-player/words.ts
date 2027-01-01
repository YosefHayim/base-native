// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    videoPlayer: VideoPlayerWords
  }
}

export interface VideoPlayerWords {
  play: string
  mute: string
  unmute: string
  seek: string
  volume: string
  fullScreen: string
}

export const englishVideoPlayerWords = {
  // Only heard, with a screen reader.
  play: 'Play',
  mute: 'Mute',
  unmute: 'Unmute',
  seek: 'Seek',
  volume: 'Volume',
  fullScreen: 'Full screen',
}
