import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'
import type { OtherWaysWords } from '../screen-other-ways'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    signInScreen: SignInScreenWords
  }
}

interface SignInScreenWords extends Pick<SharedWords, 'back'> {
  title: string
  email: string
  emailExample: string
  password: string
  showPassword: string
  hidePassword: string
  forgot: string
  // Takes the place of "forgot" after a wrong password. {email} becomes the typed email.
  resetFor: string
  signIn: string
  newHere: string
  signUp: string
  emailMissing: string
  emailIncomplete: string
  passwordMissing: string
  failed: string
}

// Everything the screen says, also through its other ways to sign in.
export interface SignInWords extends SignInScreenWords, OtherWaysWords {}

export const englishSignInScreenWords = {
  title: 'Welcome back',
  email: 'Email',
  emailExample: 'you@example.com',
  password: 'Password',
  forgot: 'Forgot password?',
  resetFor: 'Reset it for {email}',
  signIn: 'Sign in',
  newHere: 'New here?',
  signUp: 'Create an account',
  emailMissing: 'Type your email',
  emailIncomplete: 'Check your email, it looks unfinished',
  passwordMissing: 'Type your password',
  failed: "That didn't work. Check your connection",
  // Only heard, with a screen reader.
  showPassword: 'Show password',
  hidePassword: 'Hide password',
}

// The words of the screen and of each of its areas.
export function useSignInWords(passedWords: Partial<SignInWords> | undefined) {
  return useWords('signInScreen', englishSignInScreenWords, passedWords)
}
