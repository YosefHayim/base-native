import { useWords } from '../../hooks/use-words'

export interface WelcomeWords {
  start: string
  signIn: string
  // {now} and {all} become numbers. Only a screen reader says it.
  progress: string
}

const englishWords = {
  start: 'Get started',
  signIn: 'I already have an account',
  // Only heard, with a screen reader.
  progress: 'Page {now} of {all}',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    welcomeScreen: WelcomeWords
  }
}

// The words of the screen and of each of its areas.
export function useWelcomeWords(
  passedWords: Partial<WelcomeWords> | undefined,
) {
  return useWords('welcomeScreen', englishWords, passedWords)
}
