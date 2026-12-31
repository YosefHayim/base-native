import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'
import type { UserNameFieldWords } from '../screen-user-name-field'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    editProfileScreen: EditProfileWords
  }
}

export interface EditProfileWords
  extends UserNameFieldWords,
    Pick<SharedWords, 'back'> {
  title: string
  line: string
  choosePicture: string
  name: string
  about: string
  aboutExample: string
  // {count} becomes the number of letters.
  lettersLeft: string
  lettersTooMany: string
  save: string
  unsaved: string
  leave: string
  nameMissing: string
  userNameShort: string
  aboutTooLong: string
  failed: string
}

export const englishEditProfileScreenWords = {
  title: 'Edit profile',
  line: 'This is what others see',
  choosePicture: 'Change photo',
  name: 'Name',
  userName: 'User name',
  userNameFree: '{userName} is yours if you want it',
  userNameTaken: '{userName} is taken',
  freeIdeas: 'Still free',
  about: 'About you',
  aboutExample: 'What would you tell someone you just met?',
  lettersLeft: '{count} left',
  lettersTooMany: '{count} too many',
  save: 'Save',
  unsaved: "You haven't saved your changes",
  leave: 'Leave without saving',
  nameMissing: 'Type your name',
  userNameShort: 'Use at least 3 letters or numbers',
  aboutTooLong: 'Make this a little shorter',
  failed: "We couldn't save that. Check your connection and try again.",
}

// The words of the screen and of each of its areas.
export function useEditProfileWords(
  passedWords: Partial<EditProfileWords> | undefined,
) {
  return useWords(
    'editProfileScreen',
    englishEditProfileScreenWords,
    passedWords,
  )
}
