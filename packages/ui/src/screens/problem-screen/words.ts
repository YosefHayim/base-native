import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

export type ProblemKind =
  'offline' | 'update' | 'maintenance' | 'not-found' | 'broken'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    problemScreen: ProblemScreenWords
  }
}

// What one problem screen says.
export interface ProblemWords extends Pick<SharedWords, 'copied'> {
  title: string
  line: string
  // The main button.
  main: string
  goBack: string
  report: string
  // Stands over the button while the screen waits to try again by itself.
  tryingIn: (secondsLeft: number) => string
  // Gets the time as the phone writes it, such as 14:30.
  backAt: (time: string) => string
  minutesLeft: (minutes: number) => string
  fixedTitle: string
  fixedLine: string
  goOn: string
  reference: string
  copyReference: string
  failed: string
}

// The words of all five problems, for the app's list of words.
export interface ProblemScreenWords
  extends Pick<SharedWords, 'copied' | 'tryAgain'>,
    Pick<
      ProblemWords,
      | 'goBack'
      | 'report'
      | 'tryingIn'
      | 'backAt'
      | 'minutesLeft'
      | 'fixedLine'
      | 'goOn'
      | 'reference'
      | 'copyReference'
    > {
  fixedTitle: string
  offlineTitle: string
  offlineLine: string
  offlineFixedTitle: string
  offlineFailed: string
  updateTitle: string
  updateLine: string
  updateMain: string
  updateGoBack: string
  updateFailed: string
  maintenanceTitle: string
  maintenanceLine: string
  maintenanceMain: string
  maintenanceFixedTitle: string
  maintenanceFailed: string
  notFoundTitle: string
  notFoundLine: string
  notFoundFailed: string
  brokenTitle: string
  brokenLine: string
  brokenFailed: string
}

export const englishProblemScreenWords = {
  goBack: 'Go back',
  report: 'Tell us what happened',
  tryingIn: function writeTryingIn(secondsLeft: number) {
    if (secondsLeft == 1) {
      return 'Trying again in 1 second'
    }

    return `Trying again in ${secondsLeft} seconds`
  },
  backAt: function writeBackAt(time: string) {
    return `Back at ${time}`
  },
  minutesLeft: function writeMinutesLeft(minutes: number) {
    if (minutes == 1) {
      return 'about a minute from now'
    }

    return `about ${minutes} minutes from now`
  },
  fixedTitle: "It's working again",
  fixedLine: 'You can go on where you were.',
  goOn: 'Continue',
  reference: 'Reference',
  offlineTitle: "You're offline",
  offlineLine: 'Check your Wi-Fi or mobile data. Nothing you did here is lost.',
  offlineFixedTitle: "You're back online",
  offlineFailed: 'Still no connection',
  updateTitle: 'Time for an update',
  updateLine:
    'This version is too old to work with the newest one. The update takes a minute.',
  updateMain: 'Update the app',
  updateGoBack: 'Not now',
  updateFailed: 'The store did not open',
  maintenanceTitle: "We're working on the app",
  maintenanceLine: 'Everything you saved is safe.',
  maintenanceMain: 'Check again',
  maintenanceFixedTitle: "We're back",
  maintenanceFailed: 'Not ready yet',
  notFoundTitle: "This isn't here anymore",
  notFoundLine: 'It was moved or deleted, or the link has a mistake in it.',
  notFoundFailed: 'Still not there',
  brokenTitle: 'Something broke',
  brokenLine: "It's on our side, not yours. Trying again often helps.",
  brokenFailed: 'Still not working',
  // Only heard, with a screen reader.
  copyReference: 'Copy the reference',
}

// The app's words for all five problems, for the screen and each of its areas.
export function useProblemWords() {
  return useWords('problemScreen', englishProblemScreenWords)
}
