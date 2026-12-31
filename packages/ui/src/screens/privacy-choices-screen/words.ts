import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    privacyChoicesScreen: PrivacyChoicesWords
  }
}

// Words in braces become the real names or the date.
export interface PrivacyChoicesWords
  extends Pick<SharedWords, 'back' | 'done' | 'tryAgain'> {
  title: string
  line: string
  // Instead of the line, for somebody who comes back.
  chosenOn: string
  sharedWithNobody: string
  sharedWith: string
  alwaysOn: string
  details: string
  keeps: string
  keptFor: string
  goesTo: string
  staysHere: string
  onlyNecessary: string
  acceptAll: string
  saveChoice: string
  saved: string
  changeLater: string
  policy: string
  nothingToChoose: string
  goOn: string
  loadingChoices: string
  offline: string
  failedTitle: string
  failedLine: string
  failed: string
}

export const englishPrivacyChoicesScreenWords = {
  title: 'Your privacy',
  line: 'You decide what we may keep. Nothing is on until you say so.',
  chosenOn: 'You chose this on {date}. A change counts from now on.',
  sharedWithNobody: 'Only we see it',
  sharedWith: 'Also goes to {companies}',
  alwaysOn: 'Always on',
  details: 'What exactly',
  keeps: 'What we keep',
  keptFor: 'For how long',
  goesTo: 'Who else gets it',
  staysHere: 'Nobody',
  onlyNecessary: 'Only necessary',
  acceptAll: 'Accept all',
  saveChoice: 'Save my choice',
  saved: 'Your choice is saved',
  changeLater: 'Change it here whenever you like',
  policy: 'Read the privacy policy',
  nothingToChoose: 'We keep only what the app needs to work.',
  goOn: 'Continue',
  offline: "You're offline. You can save once you're back.",
  failedTitle: "Your choices didn't load",
  failedLine: 'Until they do, only what is necessary is on.',
  failed: "That didn't save. Check your connection and try again.",
  // Only heard, with a screen reader.
  loadingChoices: 'Loading your choices',
}

// The words of the screen and of each of its areas.
export function usePrivacyChoicesWords(
  passedWords: Partial<PrivacyChoicesWords> | undefined,
) {
  return useWords(
    'privacyChoicesScreen',
    englishPrivacyChoicesScreenWords,
    passedWords,
  )
}
