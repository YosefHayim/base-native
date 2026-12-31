import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'
import type { ScreenSendAgainWords } from '../screen-send-again'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    emailCodeScreen: EmailCodeWords
  }
}

export interface EmailCodeWords
  extends ScreenSendAgainWords,
    Pick<SharedWords, 'back'> {
  title: string
  line: (email: string) => string
  code: string
  check: string
  right: string
  sentAgain: string
  codeIncomplete: string
  failed: string
}

const englishWords = {
  title: 'Enter the code',
  line: function writeLine(email: string) {
    return `We sent it to ${email}`
  },
  code: 'Code from the email',
  check: 'Continue',
  right: 'That’s right',
  sendAgain: 'Send a new code',
  sendAgainIn: function writeSendAgainIn(timeLeft: string) {
    return `New code in ${timeLeft}`
  },
  sentAgain: 'A new code is on its way',
  otherEmail: 'Use another email',
  codeIncomplete: 'The code isn’t complete yet',
  failed: 'That didn’t go through. Check your connection and try again.',
}

// The words of the screen and of each of its areas.
export function useEmailCodeWords(
  passedWords: Partial<EmailCodeWords> | undefined,
) {
  return useWords('emailCodeScreen', englishWords, passedWords)
}
