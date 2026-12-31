import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    intervalTimer: IntervalTimerWords
  }
}

export interface IntervalTimerWords extends Pick<SharedWords, 'done'> {
  prepare: string
  work: string
  rest: string
  round: (round: number, rounds: number) => string
  rounds: (rounds: number) => string
  next: string
  lastOne: string
  paused: string
  timeLeft: (time: string) => string
  startOver: string
  timer: string
  start: string
  pause: string
  goOn: string
  skipForward: string
  skipBack: string
  seconds: (seconds: number) => string
}

export const englishIntervalTimerWords = {
  prepare: 'Get ready',
  work: 'Work',
  rest: 'Rest',
  round(round: number, rounds: number) {
    return `Round ${round} of ${rounds}`
  },
  rounds(rounds: number) {
    if (rounds == 1) {
      return '1 round'
    }

    return `${rounds} rounds`
  },
  // Before the name of the step that follows.
  next: 'Next',
  // In the place of the next step, while there is none.
  lastOne: 'Last one',
  paused: 'Paused',
  timeLeft(time: string) {
    return `${time} left`
  },
  startOver: 'Start over',
  // Only heard, with a screen reader.
  timer: 'Interval timer',
  start: 'Start',
  pause: 'Pause',
  goOn: 'Continue',
  skipForward: 'Skip to the next step',
  skipBack: 'Back to the start of this step',
  seconds(seconds: number) {
    if (seconds == 1) {
      return '1 second'
    }

    return `${seconds} seconds`
  },
}
