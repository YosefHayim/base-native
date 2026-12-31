// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    journeyLine: JourneyLineWords
  }
}

export interface JourneyLineWords {
  passed: (passed: number, total: number) => string
  delay: (delayMinutes: number) => string
  next: string
  arrived: string
  skipped: string
  journey: string
  spokenStatus: (status: {
    passed: string
    heading: string
    stop: string
    time: string
    delay: string
  }) => string
}

export const englishJourneyLineWords = {
  passed: function writePassed(passed: number, total: number) {
    return `${passed} of ${total}`
  },
  delay: function writeDelay(delayMinutes: number) {
    if (delayMinutes == 0) {
      return 'on time'
    }

    const minutes = Math.abs(delayMinutes)
    let unit = 'minutes'

    if (minutes == 1) {
      unit = 'minute'
    }

    if (delayMinutes < 0) {
      return `${minutes} ${unit} early`
    }

    return `${minutes} ${unit} late`
  },
  next: 'Next',
  arrived: 'Arrived',
  skipped: 'Skipped',
  // Only heard, with a screen reader.
  journey: 'Journey',
  spokenStatus: function writeSpokenStatus(status: {
    passed: string
    heading: string
    stop: string
    time: string
    delay: string
  }) {
    const { passed, heading, stop, time, delay } = status

    return `${passed}, ${heading.toLowerCase()} ${stop}, ${time}, ${delay}`
  },
}
