export interface TeleprompterWords {
  empty: string
  // Under the number of the wheel, so it has to be short.
  paceUnit: string
  // Only heard, with a screen reader.
  play: string
  pause: string
  startAgain: string
  pace: string
  spokenPace: (wordsPerMinute: number) => string
  place: string
  timeLeft: (time: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    teleprompter: TeleprompterWords
  }
}

export const englishTeleprompterWords: TeleprompterWords = {
  empty: 'No text yet',
  paceUnit: 'wpm',
  play: 'Play',
  pause: 'Pause',
  startAgain: 'Start again',
  pace: 'Pace',
  spokenPace: function writePace(wordsPerMinute) {
    return `${wordsPerMinute} words per minute`
  },
  place: 'Place in the text',
  timeLeft: function writeTimeLeft(time) {
    return `${time} left`
  },
}
