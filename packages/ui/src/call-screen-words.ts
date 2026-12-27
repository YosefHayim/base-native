export interface CallWords {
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
  close: string
}

export const englishCallWords: CallWords = {
  makeSmall: 'Make the call small',
  makeLarge: function writeMakeLarge(name) {
    return `Back to the call with ${name}`
  },
  calling: 'Calling',
  ended: 'Call ended',
  lasted: function writeLasted(time) {
    return `You talked for ${time}`
  },
  mute: 'Mute',
  muted: 'Muted',
  speaker: 'Speaker',
  video: 'Video',
  flip: 'Flip',
  end: 'End',
  yourPicture: 'Your picture. Press to move it.',
  moveToCorner: 'Move to the next corner',
  lost: 'Connecting again',
  lostLine: 'Stay here, it usually takes a few seconds.',
  weak: 'Your connection is weak',
  theirsWeak: function writeTheirsWeak(name) {
    return `${name}'s connection is weak`
  },
  talkingWhileMuted: function writeTalkingWhileMuted(name) {
    return `${name} can't hear you`
  },
  unmute: 'Unmute',
  turnOffVideo: 'Turn off video',
  theirVideoOff: function writeTheirVideoOff(name) {
    return `${name}'s video is off`
  },
  callAgain: 'Call again',
  close: 'Close',
}
