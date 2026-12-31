import type { SharedWords } from '../../design/language'

export interface SidebarWords extends Pick<SharedWords, 'close'> {
  toggleSidebar: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    sidebar: SidebarWords
  }
}

export const englishSidebarWords = {
  // Only heard, with a screen reader.
  toggleSidebar: 'Toggle sidebar',
}
