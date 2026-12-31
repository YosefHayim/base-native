import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The words of the screen and of each of its areas.
export function useCallWords(passedWords: Partial<CallWords> | undefined) {
  return useWords('callScreen', englishCallScreenWords, passedWords)
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    callScreen: CallWords
  }
}

export interface CallWords extends Pick<SharedWords, 'close'> {
  makeSmall: string
  // The spoken name of the small call.
  makeLarge: (name: string) => string
  calling: string
  ended: string
  // Under it, with the time the call took.
  lasted: (time: string) => string
  mute: string
  muted: string
  speaker: string
  video: string
  flip: string
  end: string
  yourPicture: string
  moveToCorner: string
  lost: string
  lostLine: string
  weak: string
  theirsWeak: (name: string) => string
  talkingWhileMuted: (name: string) => string
  unmute: string
  turnOffVideo: string
  theirVideoOff: (name: string) => string
  callAgain: string
}

export const englishCallScreenWords = {
  calling: 'Calling',
  ended: 'Call ended',
  lasted(time: string) {
    return `You talked for ${time}`
  },
  mute: 'Mute',
  muted: 'Muted',
  speaker: 'Speaker',
  video: 'Video',
  flip: 'Flip',
  end: 'End',
  lost: 'Connecting again',
  lostLine: 'Stay here, it usually takes a few seconds.',
  weak: 'Your connection is weak',
  theirsWeak(name: string) {
    return `${name}'s connection is weak`
  },
  talkingWhileMuted(name: string) {
    return `${name} can't hear you`
  },
  unmute: 'Unmute',
  turnOffVideo: 'Turn off video',
  theirVideoOff(name: string) {
    return `${name}'s video is off`
  },
  callAgain: 'Call again',
  // Only heard, with a screen reader.
  makeSmall: 'Make the call small',
  makeLarge(name: string) {
    return `Back to the call with ${name}`
  },
  yourPicture: 'Your picture. Press to move it.',
  moveToCorner: 'Move to the next corner',
}
