import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    askPermissionScreen: AskPermissionWords
  }
}

export interface AskPermissionWords extends Pick<SharedWords, 'back'> {
  // Apple wants "Continue" or "Next" here and never "Allow".
  goOn: string
  next: string
  later: string
  blocked: string
  openSettings: string
  goWithout: string
  failed: string
}

const englishWords = {
  goOn: 'Continue',
  next: 'Your phone asks next. You can change it later.',
  later: 'Not now',
  blocked: "It's off for this app. To turn it on in Settings:",
  openSettings: 'Open Settings',
  goWithout: 'Go on without it',
  failed: "Your phone didn't ask. Try again.",
}

// The words of the screen and of each of its areas.
export function useAskPermissionWords(
  passedWords: Partial<AskPermissionWords> | undefined,
) {
  return useWords('askPermissionScreen', englishWords, passedWords)
}
