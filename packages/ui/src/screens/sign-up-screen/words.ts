import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'
import type { NewPasswordFieldWords } from '../screen-new-password-field'
import type { OtherWaysWords } from '../screen-other-ways'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    signUpScreen: SignUpScreenWords
  }
}

interface SignUpScreenWords extends Pick<SharedWords, 'back'> {
  title: string
  haveAccount: string
  signIn: string
  name: string
  email: string
  emailExample: string
  // Stands before the repaired address: "Did you mean noa@gmail.com".
  didYouMean: string
  password: string
  lengthRule: string
  create: string
  // Stands before the two links.
  agree: string
  terms: string
  privacy: string
  nameMissing: string
  emailMissing: string
  emailIncomplete: string
  passwordMissing: string
  passwordWeak: string
  failed: string
}

// Everything the screen says, also through its password field and its other
// ways to sign up.
export interface SignUpWords
  extends SignUpScreenWords,
    NewPasswordFieldWords,
    OtherWaysWords {}

export const englishSignUpScreenWords = {
  title: 'Create your account',
  haveAccount: 'Already have one?',
  signIn: 'Sign in',
  name: 'Name',
  email: 'Email',
  emailExample: 'you@example.com',
  didYouMean: 'Did you mean',
  password: 'Password',
  lengthRule: 'At least 8 characters',
  create: 'Create account',
  agree: 'By joining you agree to our',
  terms: 'Terms',
  privacy: 'Privacy policy',
  nameMissing: 'Type your name',
  emailMissing: 'Type your email',
  emailIncomplete: 'Check your email, it looks unfinished',
  passwordMissing: 'Choose a password',
  passwordWeak: 'This password needs a little more',
  failed: "That didn't work. Check your connection",
}

// The words of the screen and of each of its areas.
export function useSignUpWords(passedWords: Partial<SignUpWords> | undefined) {
  return useWords('signUpScreen', englishSignUpScreenWords, passedWords)
}
