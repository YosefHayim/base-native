import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'
import type { DeleteHoldWords } from '../delete-account-hold'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    deleteAccountScreen: DeleteAccountWords
  }
}

export interface DeleteAccountWords
  extends DeleteHoldWords,
    Pick<SharedWords, 'back' | 'close'> {
  title: string
  line: string
  export: string
  exportLine: string
  why: string
  whyNote: string
  failed: string
  deletedTitle: string
  // Without a date, everything is gone at once.
  deletedLine: string
  deletedUntilLine: (date: string) => string
}

const englishWords = {
  title: 'Delete your account',
  line: 'This goes with it, for you and for everyone you shared it with.',
  export: 'Take a copy with you',
  exportLine: 'We email you everything as one file',
  why: 'What made you decide?',
  whyNote: 'You don’t have to answer.',
  hold: 'Hold to delete',
  keepHolding: 'Keep holding to delete',
  pressAgain: 'Press again to delete',
  failed: 'Nothing was deleted. Check your connection and try again.',
  deletedTitle: 'Your account is deleted',
  deletedLine: 'Everything is gone, and we won’t email you again.',
  deletedUntilLine: function writeUntil(date: string) {
    return `Changed your mind? Sign in before ${date} and all of it comes back. After that it’s gone for good.`
  },
}

// The words of the screen and of each of its areas.
export function useDeleteAccountWords(
  passedWords: Partial<DeleteAccountWords> | undefined,
) {
  return useWords('deleteAccountScreen', englishWords, passedWords)
}
