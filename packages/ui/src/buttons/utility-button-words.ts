import type { SharedWords } from '../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    utilityButton: UtilityButtonWords
  }
}

export interface UtilityButtonWords
  extends Pick<SharedWords, 'copy' | 'close'> {
  edit: string
  expand: string
  more: string
  settings: string
}

export const englishUtilityButtonWords = {
  // Only heard, with a screen reader.
  edit: 'Edit',
  expand: 'Expand',
  more: 'More',
  settings: 'Settings',
}

export type UtilityAction =
  'copy' | 'edit' | 'expand' | 'more' | 'settings' | 'dismiss'

export function nameUtilityAction(
  action: UtilityAction,
  words: UtilityButtonWords,
): string {
  if (action == 'dismiss') {
    return words.close
  }

  return words[action]
}
