import type { PollCount } from './poll-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    poll: PollWords
  }
}

export interface PollWords {
  vote: string
  changeVote: string
  closed: string
  votes: (count: number) => string
  daysLeft: (count: number) => string
  hoursLeft: (count: number) => string
  minutesLeft: (count: number) => string
  secondsLeft: (count: number) => string
  describeResult: (label: string, count: PollCount) => string
}

export const englishPollWords = {
  vote: 'Vote',
  changeVote: 'Change my vote',
  closed: 'Closed',
  votes: function writeVotes(count: number) {
    if (count == 1) {
      return '1 vote'
    }

    return `${count} votes`
  },
  daysLeft: function writeDaysLeft(count: number) {
    return `${count} days left`
  },
  hoursLeft: function writeHoursLeft(count: number) {
    return `${count} h left`
  },
  minutesLeft: function writeMinutesLeft(count: number) {
    return `${count} min left`
  },
  secondsLeft: function writeSecondsLeft(count: number) {
    return `${count} s left`
  },
  // Only heard, with a screen reader.
  describeResult: function writeResult(
    label: string,
    count: { votes: number; percent: number },
  ) {
    if (count.votes == 1) {
      return `${label}, ${count.percent} percent, 1 vote`
    }

    return `${label}, ${count.percent} percent, ${count.votes} votes`
  },
}
