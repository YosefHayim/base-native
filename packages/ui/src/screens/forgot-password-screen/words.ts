import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'
import type { ScreenSendAgainWords } from '../screen-send-again'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    forgotPasswordScreen: ForgotPasswordWords
  }
}

export interface ForgotPasswordWords
  extends ScreenSendAgainWords,
    Pick<SharedWords, 'back'> {
  title: string
  line: string
  email: string
  emailPlaceholder: string
  // Stands before an address that looks mistyped, such as anna@gmial.com.
  didYouMean: string
  sendLink: string
  sentTitle: string
  sentLine: (email: string) => string
  sentAgain: string
  backToSignIn: string
  emailMissing: string
  emailIncomplete: string
  failed: string
}

const englishWords = {
  title: 'Forgot your password?',
  line: 'Type your email and we’ll send you a link to choose a new one.',
  email: 'Email',
  emailPlaceholder: 'you@example.com',
  didYouMean: 'Did you mean',
  sendLink: 'Send the link',
  sentTitle: 'Check your email',
  // Never say whether an account exists. That tells a stranger who uses the app.
  sentLine: function writeSentLine(email: string) {
    return `If there is an account for ${email}, a link is on its way. It can take a minute, and it may be in your spam folder.`
  },
  sendAgain: 'Send it again',
  sendAgainIn: function writeSendAgainIn(timeLeft: string) {
    return `Send again in ${timeLeft}`
  },
  sentAgain: 'Sent once more',
  otherEmail: 'Use another email',
  backToSignIn: 'Back to sign in',
  emailMissing: 'Type your email first',
  emailIncomplete: 'This email isn’t complete, like name@example.com',
  failed: 'That didn’t go through. Check your connection and try again.',
}

// The words of the screen and of each of its areas.
export function useForgotPasswordWords(
  passedWords: Partial<ForgotPasswordWords> | undefined,
) {
  return useWords('forgotPasswordScreen', englishWords, passedWords)
}
