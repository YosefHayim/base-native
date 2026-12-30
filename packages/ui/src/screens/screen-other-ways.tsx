// The words and settings of the other ways to sign in. How they look is in
// other-ways-to-sign-in.tsx.
import type { StyleProp, ViewStyle } from 'react-native'

import { useWords } from '../hooks/use-words'

export interface OtherWaysWords {
  or: string
  apple: string
  google: string
  passkey: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    screenOtherWays: OtherWaysWords
  }
}

const englishWords = {
  or: 'or',
  apple: 'Continue with Apple',
  google: 'Continue with Google',
  passkey: 'Use a passkey',
}

export interface OtherWaysProps {
  // The words the screen was given. They win over the app's.
  words?: Partial<OtherWaysWords> | undefined
  disabled?: boolean
  onApple?: (() => void) | undefined
  onGoogle?: (() => void) | undefined
  onPasskey?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

export function useOtherWaysWords(passedWords: OtherWaysProps['words']) {
  return useWords('screenOtherWays', englishWords, passedWords)
}
