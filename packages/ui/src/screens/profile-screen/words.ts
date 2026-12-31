import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    profileScreen: ProfileWords
  }
}

export interface ProfileWords extends Pick<SharedWords, 'back'> {
  edit: string
  share: string
  openPicture: string
  // Stands where the line about the person will be, until there is one.
  addLine: string
}

export const englishProfileScreenWords = {
  edit: 'Edit',
  addLine: 'Add a few words about you',
  // Only heard, with a screen reader.
  share: 'Share profile',
  openPicture: 'Open the photo',
}

// The words of the screen and of each of its areas.
export function useProfileWords(
  passedWords: Partial<ProfileWords> | undefined,
) {
  return useWords('profileScreen', englishProfileScreenWords, passedWords)
}
