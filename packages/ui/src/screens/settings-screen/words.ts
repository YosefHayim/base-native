import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    settingsScreen: SettingsWords
  }
}

export interface SettingsWords
  extends Pick<SharedWords, 'back' | 'clearSearch'> {
  title: string
  searchSettings: string
  // {searched} becomes what was typed.
  nothingFound: string
  failed: string
}

export const englishSettingsScreenWords = {
  title: 'Settings',
  searchSettings: 'Search settings',
  nothingFound: 'Nothing here is called “{searched}”',
  failed: "That didn't go through. Check your connection and try again.",
}

// The words of the screen and of each of its areas.
export function useSettingsWords(
  passedWords: Partial<SettingsWords> | undefined,
) {
  return useWords('settingsScreen', englishSettingsScreenWords, passedWords)
}
