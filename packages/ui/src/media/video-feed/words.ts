// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    videoFeed: VideoFeedWords
  }
}

export interface VideoFeedWords {
  play: string
  pause: string
  positionInClip: string
  clipBefore: string
  nextClip: string
}

export const englishVideoFeedWords = {
  // Only heard, with a screen reader.
  play: 'Play',
  pause: 'Pause',
  positionInClip: 'Place in the clip',
  clipBefore: 'Clip before',
  nextClip: 'Next clip',
}
