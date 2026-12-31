// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    videoTrimmer: VideoTrimmerWords
  }
}

// Words in braces become the real number of seconds.
export interface VideoTrimmerWords {
  start: string
  end: string
  length: string
  // Beside the time while a handle can't go further.
  atLeast: string
  atMost: string
  // While the finger is away from the film and the handle moves in small steps.
  fine: string
  playhead: string
  frameEarlier: string
  frameLater: string
  chooseHandle: string
}

export const englishVideoTrimmerWords = {
  start: 'Start',
  end: 'End',
  length: '{seconds} s',
  atLeast: 'at least {seconds} s',
  atMost: 'at most {seconds} s',
  fine: 'small steps',
  // Only heard, with a screen reader.
  playhead: 'Playhead',
  frameEarlier: 'One frame earlier',
  frameLater: 'One frame later',
  chooseHandle: 'Which end to move',
}
