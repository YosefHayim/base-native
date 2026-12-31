// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    audioPlayer: AudioPlayerWords
  }
}

export interface AudioPlayerWords {
  play: string
  pause: string
  positionInRecording: string
  skipBackBy: (seconds: number) => string
  skipForwardBy: (seconds: number) => string
  previous: string
  next: string
  speedNow: (speed: number) => string
  chapters: string
  scrubHint: string
  finer: string
  volume: string
  mute: string
  unmute: string
}

export const englishAudioPlayerWords = {
  scrubHint: 'Pull away to refine',
  finer: 'finer',
  // Only heard, with a screen reader.
  play: 'Play',
  pause: 'Pause',
  positionInRecording: 'Place in the recording',
  skipBackBy(seconds: number) {
    return `Back, ${seconds} s`
  },
  skipForwardBy(seconds: number) {
    return `Forward, ${seconds} s`
  },
  previous: 'Previous',
  next: 'Next',
  speedNow(speed: number) {
    return `Speed, ${speed}×`
  },
  chapters: 'Chapters',
  volume: 'Volume',
  mute: 'Mute',
  unmute: 'Unmute',
}
